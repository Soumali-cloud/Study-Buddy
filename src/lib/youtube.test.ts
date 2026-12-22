import { describe, expect, it } from "vitest";
import { videoNotesRequestSchema } from "./schemas";
import { parseTimestamp, parseYouTubeUrl } from "./youtube";

const CANONICAL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

describe("parseYouTubeUrl", () => {
  it.each([
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com/watch?v=dQw4w9WgXcQ&t=42s",
    "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ?si=abc",
    "https://www.youtube.com/shorts/dQw4w9WgXcQ",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
    "  https://youtu.be/dQw4w9WgXcQ  ",
  ])("normalises %s", (input) => {
    expect(parseYouTubeUrl(input)).toBe(CANONICAL);
  });

  it.each([
    "",
    "not a url",
    "https://vimeo.com/123456789",
    "https://evil.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/watch?v=short",
    "https://www.youtube.com/playlist?list=PL123",
    "javascript:alert(1)",
    "ftp://youtube.com/watch?v=dQw4w9WgXcQ",
  ])("rejects %s", (input) => {
    expect(parseYouTubeUrl(input)).toBeNull();
  });
});

describe("parseTimestamp", () => {
  it.each([
    ["90", 90],
    ["1:30", 90],
    ["1:02:30", 3750],
    ["0:00", 0],
  ])("parses %s", (input, seconds) => {
    expect(parseTimestamp(input)).toBe(seconds);
  });

  it.each(["", "abc", "1:2:3:4", "-5", "1.5", "1:xx"])("rejects %s", (input) => {
    expect(parseTimestamp(input)).toBeNull();
  });
});

describe("videoNotesRequestSchema", () => {
  const url = CANONICAL;

  it("accepts a link with no times", () => {
    expect(videoNotesRequestSchema.safeParse({ url }).success).toBe(true);
  });

  it("accepts a valid range", () => {
    expect(videoNotesRequestSchema.safeParse({ url, startSeconds: 60, endSeconds: 600 }).success).toBe(true);
  });

  it("rejects non-YouTube links", () => {
    expect(videoNotesRequestSchema.safeParse({ url: "https://vimeo.com/1" }).success).toBe(false);
  });

  it("rejects an end before the start", () => {
    expect(videoNotesRequestSchema.safeParse({ url, startSeconds: 600, endSeconds: 60 }).success).toBe(false);
  });

  it("rejects ranges over 90 minutes", () => {
    expect(videoNotesRequestSchema.safeParse({ url, startSeconds: 0, endSeconds: 90 * 60 + 1 }).success).toBe(false);
  });
});
