import { describe, expect, it } from "vitest";
import { flashcardsResponseSchema, parseModelJson, quizResponseSchema } from "./study-schemas";

const mcq = (over = {}) => ({
  type: "mcq",
  topic: "Complexity",
  question: "What is the time complexity of binary search?",
  options: ["O(n)", "O(log n)", "O(1)", "O(n^2)"],
  answerIndex: 1,
  explanation: "It halves the range each step.",
  ...over,
});
const short = { type: "short", topic: "Complexity", question: "Why must the array be sorted?", answer: "So halves can be discarded." };

describe("parseModelJson", () => {
  it("parses plain JSON", () => {
    expect(parseModelJson('{"a":1}')).toEqual({ a: 1 });
  });

  it("strips markdown code fences", () => {
    expect(parseModelJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });

  it("repairs a lone backslash (LaTeX) that would make the JSON invalid", () => {
    expect(parseModelJson('{"a":"O(\\log n)"}')).toEqual({ a: "O(\\log n)" });
  });

  it("keeps valid escapes such as \\n and \\\\ intact", () => {
    expect(parseModelJson('{"a":"line1\\nline2 \\\\ done"}')).toEqual({ a: "line1\nline2 \\ done" });
  });

  it("throws on invalid JSON", () => {
    expect(() => parseModelJson("not json")).toThrow();
  });
});

describe("flashcardsResponseSchema", () => {
  const card = { front: "Q", back: "A" };

  it("accepts a normal deck", () => {
    expect(flashcardsResponseSchema.safeParse({ cards: [card, card, card] }).success).toBe(true);
  });

  it("rejects too few cards or empty text", () => {
    expect(flashcardsResponseSchema.safeParse({ cards: [card] }).success).toBe(false);
    expect(flashcardsResponseSchema.safeParse({ cards: [card, card, { front: "", back: "A" }] }).success).toBe(false);
  });
});

describe("quizResponseSchema", () => {
  it("accepts mixed mcq and short questions", () => {
    expect(quizResponseSchema.safeParse({ questions: [mcq(), mcq(), short] }).success).toBe(true);
  });

  it("rejects an mcq without exactly 4 options", () => {
    const bad = mcq({ options: ["a", "b", "c"] });
    expect(quizResponseSchema.safeParse({ questions: [bad, mcq(), short] }).success).toBe(false);
  });

  it("rejects an out-of-range answer index", () => {
    const bad = mcq({ answerIndex: 4 });
    expect(quizResponseSchema.safeParse({ questions: [bad, mcq(), short] }).success).toBe(false);
  });

  it("rejects unknown question types", () => {
    const bad = { ...short, type: "essay" };
    expect(quizResponseSchema.safeParse({ questions: [bad, mcq(), mcq()] }).success).toBe(false);
  });
});
