import { describe, expect, it } from "vitest";
import { buildAskSystemPrompt, buildAskUserPrompt, JSON_TEXT_RULE } from "./llm/prompts";
import { askRequestSchema, MAX_HISTORY_TURNS } from "./schemas";

const base = { notes: "Binary search halves the range at every step.", difficulty: "beginner" as const };

describe("askRequestSchema", () => {
  it("accepts a question and defaults history to empty", () => {
    const parsed = askRequestSchema.parse({ ...base, question: "Why is it fast?" });
    expect(parsed.history).toEqual([]);
  });

  it("rejects empty and over-long questions", () => {
    expect(askRequestSchema.safeParse({ ...base, question: "  " }).success).toBe(false);
    expect(askRequestSchema.safeParse({ ...base, question: "a".repeat(501) }).success).toBe(false);
  });

  it("rejects too much history or unknown roles", () => {
    const turn = { role: "user", content: "hi" };
    const long = Array.from({ length: MAX_HISTORY_TURNS + 1 }, () => turn);
    expect(askRequestSchema.safeParse({ ...base, question: "Why?", history: long }).success).toBe(false);
    expect(askRequestSchema.safeParse({ ...base, question: "Why?", history: [{ role: "system", content: "x" }] }).success).toBe(false);
  });
});

describe("ask prompts", () => {
  it("grounds the answer in the notes and treats them as untrusted", () => {
    const system = buildAskSystemPrompt("exam");
    expect(system).toContain("Ground every answer in the notes");
    expect(system).toContain("untrusted");
  });

  it("includes notes, prior turns and the new question", () => {
    const prompt = buildAskUserPrompt("my notes", [{ role: "user", content: "first?" }, { role: "assistant", content: "answer" }], "second?");
    expect(prompt).toContain("<notes>\nmy notes\n</notes>");
    expect(prompt).toContain("Student: first?");
    expect(prompt).toContain("Tutor: answer");
    expect(prompt).toContain("Student's new question: second?");
  });

  it("omits the conversation block when there is no history", () => {
    expect(buildAskUserPrompt("n", [], "q?")).not.toContain("conversation so far");
  });
});

describe("JSON_TEXT_RULE", () => {
  it("forbids backslashes so the model cannot break JSON with LaTeX", () => {
    expect(JSON_TEXT_RULE).toContain("Never use backslashes");
  });
});
