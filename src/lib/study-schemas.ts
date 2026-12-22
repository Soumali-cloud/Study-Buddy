import { z } from "zod";

/**
 * Shapes the LLM must return. Design decision: never trust model output. We ask for JSON,
 * then validate it with Zod, so a malformed answer becomes a clean retry instead of a UI crash.
 */
export const flashcardSchema = z.object({
  front: z.string().trim().min(1),
  back: z.string().trim().min(1),
});
export const flashcardsResponseSchema = z.object({
  cards: z.array(flashcardSchema).min(3).max(20),
});

const mcqSchema = z.object({
  type: z.literal("mcq"),
  topic: z.string().trim().min(1),
  question: z.string().trim().min(1),
  options: z.array(z.string().trim().min(1)).length(4),
  answerIndex: z.number().int().min(0).max(3),
  explanation: z.string().trim().min(1),
});

const shortSchema = z.object({
  type: z.literal("short"),
  topic: z.string().trim().min(1),
  question: z.string().trim().min(1),
  answer: z.string().trim().min(1),
});

export const quizQuestionSchema = z.discriminatedUnion("type", [mcqSchema, shortSchema]);
export const quizResponseSchema = z.object({
  questions: z.array(quizQuestionSchema).min(3).max(15),
});

export type Flashcard = z.infer<typeof flashcardSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type FlashcardsResponse = z.infer<typeof flashcardsResponseSchema>;
export type QuizResponse = z.infer<typeof quizResponseSchema>;

/**
 * Models sometimes wrap JSON in ```json fences even when told not to, and sometimes put a
 * single backslash in a string (e.g. LaTeX "\log"), which is invalid JSON. We try the text as
 * is first, then retry with lone backslashes doubled so they survive as literal backslashes.
 */
export function parseModelJson(text: string): unknown {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return JSON.parse(cleaned);
  } catch {
    // Double any backslash that is not part of a valid JSON escape (\" \\ \/ \b \f \n \r \t \uXXXX).
    return JSON.parse(cleaned.replace(/\\(?!["\\/bfnrt]|u[0-9a-fA-F]{4})/g, "\\\\"));
  }
}
