import { buildVideoNotesSystemPrompt, buildVideoNotesUserPrompt } from "./prompts";
import { complete, type VideoInput } from "./providers";

/** Turns a lecture video into Markdown study notes. The output feeds the same explain/quiz pipeline. */
export function videoToNotes(video: VideoInput): Promise<string> {
  return complete({
    system: buildVideoNotesSystemPrompt(),
    user: buildVideoNotesUserPrompt(),
    video,
    maxTokens: 4000,
    // Watching a video takes longer than reading text, so give it more time.
    timeoutMs: 90_000,
  });
}
