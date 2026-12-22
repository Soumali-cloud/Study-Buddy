import { describe, expect, it } from "vitest";
import { DIFFICULTIES, DIFFICULTY_GUIDANCE } from "@/lib/difficulty";
import { explainRequestSchema, MAX_NOTES_CHARS } from "@/lib/schemas";
import { buildExplainSystemPrompt, buildExplainUserPrompt } from "./prompts";

describe("buildExplainSystemPrompt", () => {
  it.each(DIFFICULTIES)("includes the guidance for %s", (level) => {
    expect(buildExplainSystemPrompt(level)).toContain(DIFFICULTY_GUIDANCE[level]);
  });

  it("tells the model to treat notes as untrusted", () => {
    expect(buildExplainSystemPrompt("beginner")).toContain("untrusted");
  });
});

describe("buildExplainUserPrompt", () => {
  it("wraps the notes in delimiters", () => {
    const prompt = buildExplainUserPrompt("hello world");
    expect(prompt).toContain("<notes>\nhello world\n</notes>");
  });
});

describe("explainRequestSchema", () => {
  const notes = "Binary search halves the search space on every step.";

  it("accepts valid input", () => {
    expect(explainRequestSchema.safeParse({ notes, difficulty: "exam" }).success).toBe(true);
  });

  it("rejects too-short notes", () => {
    expect(explainRequestSchema.safeParse({ notes: "hi", difficulty: "exam" }).success).toBe(false);
  });

  it("rejects notes over the size limit", () => {
    const huge = "a".repeat(MAX_NOTES_CHARS + 1);
    expect(explainRequestSchema.safeParse({ notes: huge, difficulty: "exam" }).success).toBe(false);
  });

  it("rejects unknown difficulty values", () => {
    expect(explainRequestSchema.safeParse({ notes, difficulty: "impossible" }).success).toBe(false);
  });
});
