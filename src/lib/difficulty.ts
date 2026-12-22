import { z } from "zod";

/**
 * Single source of truth for difficulty levels.
 * Design decision: define the list once and derive the type + validator from it,
 * so the UI slider, the API validation and the prompts can never drift apart.
 */
export const DIFFICULTIES = ["beginner", "intermediate", "exam"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const difficultySchema = z.enum(DIFFICULTIES);

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  exam: "Exam-level",
};

/** Instructions that change how the LLM explains, per difficulty. */
export const DIFFICULTY_GUIDANCE: Record<Difficulty, string> = {
  beginner:
    "Assume no prior knowledge. Use plain language, everyday analogies, and define every technical term the first time you use it.",
  intermediate:
    "Assume the reader knows the basics. Focus on how the ideas connect, and include one worked example.",
  exam:
    "Be precise and concise, as in a revision sheet. Use correct terminology, state key formulas and edge cases, and flag common exam pitfalls.",
};
