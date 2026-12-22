import type { ZodType } from "zod";
import type { Difficulty } from "@/lib/difficulty";
import { flashcardsResponseSchema, parseModelJson, quizResponseSchema } from "@/lib/study-schemas";
import { LlmError } from "./errors";
import { buildFlashcardsSystemPrompt, buildQuizSystemPrompt, buildStudyUserPrompt } from "./prompts";
import { complete } from "./providers";

/**
 * Ask for JSON, validate it, and retry once if the model produced something unusable.
 * Design decision: "LLM output is untrusted input". Validation at this boundary means the
 * rest of the app can rely on the types.
 */
async function completeJson<T>(schema: ZodType<T>, system: string, user: string, maxTokens: number): Promise<T> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const text = await complete({ system, user, maxTokens, json: true, timeoutMs: 40_000 });
    try {
      return schema.parse(parseModelJson(text));
    } catch (error) {
      console.warn(`Model JSON failed validation (attempt ${attempt})`, error instanceof Error ? error.message : error);
    }
  }
  throw new LlmError("The AI's answer was in an unreadable format. Please try again.", 502);
}

export function generateFlashcards(notes: string, difficulty: Difficulty) {
  return completeJson(
    flashcardsResponseSchema,
    buildFlashcardsSystemPrompt(difficulty),
    buildStudyUserPrompt(notes, "Make flashcards from these notes."),
    3000,
  );
}

export function generateQuiz(notes: string, difficulty: Difficulty) {
  return completeJson(
    quizResponseSchema,
    buildQuizSystemPrompt(difficulty),
    buildStudyUserPrompt(notes, "Write the quiz for these notes."),
    4000,
  );
}
