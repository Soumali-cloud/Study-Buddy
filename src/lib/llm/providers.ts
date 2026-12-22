import Anthropic from "@anthropic-ai/sdk";
import { LlmError } from "./errors";

/**
 * Provider abstraction: feature code calls `complete()` and never knows which vendor answers.
 * Design decision: swapping LLM vendors (free tier vs paid, or if a vendor changes pricing)
 * is then a one-env-var change, not a rewrite.
 */
export type Provider = "gemini" | "anthropic";

export interface VideoInput {
  /** Canonical YouTube URL (already validated by parseYouTubeUrl). */
  url: string;
  startSeconds?: number;
  endSeconds?: number;
}

export interface CompleteInput {
  system: string;
  user: string;
  maxTokens?: number;
  video?: VideoInput;
  timeoutMs?: number;
  /** Ask the provider for JSON output (used for quizzes and flashcards). */
  json?: boolean;
}

export function getProvider(): Provider {
  return process.env.LLM_PROVIDER === "anthropic" ? "anthropic" : "gemini";
}

export async function complete(input: CompleteInput): Promise<string> {
  return getProvider() === "anthropic" ? completeAnthropic(input) : completeGemini(input);
}

/** Maps a failed Gemini response to a friendly message. */
function geminiFailure(status: number, body: string, hasVideo: boolean, model: string): LlmError {
  const detail = `Gemini error ${status} (${model}): ${body}`;
  if (status === 429) return new LlmError("The free AI quota is used up for now. Wait a minute and try again.", 429, detail);
  // For video requests, Google answers 400/403/404 when the video is private, deleted or unreadable.
  if ([400, 403, 404].includes(status) && hasVideo)
    return new LlmError(
      "Couldn't read that video. It must be a public YouTube video (not private, unlisted or age-restricted), and short enough to process.",
      422,
      detail,
    );
  if (status === 403) return new LlmError("The AI service rejected the request. Check the API key and its permissions.", 502, detail);
  return new LlmError("The AI service is busy right now. Please try again in a moment.", 502, detail);
}

async function completeGemini({ system, user, maxTokens = 1500, video, timeoutMs = 25_000, json }: CompleteInput): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new LlmError("The server is missing its AI API key.", 500, "GEMINI_API_KEY is not set.");

  const primary = process.env.GEMINI_MODEL ?? "gemini-flash-lite-latest";
  // Free-tier models get overloaded (503) at times, so we fall back to a second model.
  // Order: primary, fallback, then primary again after a short pause (overloads are often brief).
  const fallback = "gemini-3.5-flash-lite";
  const models = primary === fallback ? [primary, primary] : [primary, fallback, primary];

  const parts: object[] = [];
  if (video) {
    const videoMetadata: Record<string, string> = {};
    if (video.startSeconds !== undefined) videoMetadata.startOffset = `${video.startSeconds}s`;
    if (video.endSeconds !== undefined) videoMetadata.endOffset = `${video.endSeconds}s`;
    parts.push({
      fileData: { fileUri: video.url },
      ...(Object.keys(videoMetadata).length ? { videoMetadata } : {}),
    });
  }
  parts.push({ text: user });

  let lastError: Error = new LlmError("No AI model could be reached.");
  for (const [attempt, model] of models.entries()) {
    if (attempt === models.length - 1) await new Promise((resolve) => setTimeout(resolve, 1500));
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        // Fail fast so the user isn't left staring at a spinner if Google is overloaded.
        signal: AbortSignal.timeout(timeoutMs),
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts }],
          generationConfig: { maxOutputTokens: maxTokens, ...(json ? { responseMimeType: "application/json" } : {}) },
        }),
      });

      if (!res.ok) {
        lastError = geminiFailure(res.status, await res.text(), Boolean(video), model);
        // Only temporary problems are worth trying another model for; a bad request isn't.
        if ([429, 500, 503, 504].includes(res.status)) continue;
        throw lastError;
      }

      const data = await res.json();
      const text: string = (data.candidates?.[0]?.content?.parts ?? [])
        .map((p: { text?: string }) => p.text ?? "")
        .join("");
      if (!text) throw new LlmError("The AI returned an empty answer. Please try again.", 502);
      return text;
    } catch (error) {
      // LlmErrors reaching here were thrown on purpose (not retryable); temporary ones used `continue`.
      if (error instanceof LlmError) throw error;
      // Timeouts and network errors are temporary; try the next model.
      const e = error as Error;
      if (e.name === "TimeoutError" || e.name === "TypeError") {
        lastError = new LlmError("The AI took too long to answer. Try again, or use a shorter video.", 504, e.message);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

async function completeAnthropic({ system, user, maxTokens = 1500, video }: CompleteInput): Promise<string> {
  if (video) throw new LlmError("Video input needs the Gemini provider.", 501);
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const response = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5-6",
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: user }],
  });
  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n");
  if (!text) throw new LlmError("The AI returned an empty answer. Please try again.", 502);
  return text;
}
