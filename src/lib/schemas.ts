import { z } from "zod";
import { difficultySchema } from "@/lib/difficulty";
import { parseYouTubeUrl } from "@/lib/youtube";

// Cap input size: protects your API bill and stays inside the model's context window.
export const MAX_NOTES_CHARS = 20_000;

export const explainRequestSchema = z.object({
  notes: z.string().trim().min(20, "Please paste at least a few sentences.").max(MAX_NOTES_CHARS),
  difficulty: difficultySchema,
});

// Longest clip we process in one go. Keeps free-tier token use and wait time reasonable.
export const MAX_VIDEO_SECONDS = 90 * 60;

export const videoNotesRequestSchema = z
  .object({
    url: z.string().trim().min(1, "Paste a YouTube link."),
    startSeconds: z.number().int().min(0).optional(),
    endSeconds: z.number().int().min(1).optional(),
  })
  .superRefine((value, ctx) => {
    if (!parseYouTubeUrl(value.url)) {
      ctx.addIssue({ code: "custom", path: ["url"], message: "That doesn't look like a YouTube video link." });
    }
    const { startSeconds, endSeconds } = value;
    if (startSeconds !== undefined && endSeconds !== undefined && endSeconds <= startSeconds) {
      ctx.addIssue({ code: "custom", path: ["endSeconds"], message: "The end time must be after the start time." });
    }
    if (endSeconds !== undefined && endSeconds - (startSeconds ?? 0) > MAX_VIDEO_SECONDS) {
      ctx.addIssue({ code: "custom", path: ["endSeconds"], message: "Pick a section of 90 minutes or less." });
    }
  });

export const MAX_QUESTION_CHARS = 500;
export const MAX_HISTORY_TURNS = 6;

/** A question about the student's notes, plus the last few turns so follow-ups make sense. */
export const askRequestSchema = explainRequestSchema.extend({
  question: z.string().trim().min(3, "Type a question first.").max(MAX_QUESTION_CHARS, "Keep the question under 500 characters."),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) }))
    .max(MAX_HISTORY_TURNS)
    .default([]),
});
export type AskRequest = z.infer<typeof askRequestSchema>;
