import { NextResponse } from "next/server";
import { LlmError } from "@/lib/llm/errors";
import { videoToNotes } from "@/lib/llm/video";
import { videoNotesRequestSchema } from "@/lib/schemas";
import { parseYouTubeUrl } from "@/lib/youtube";

// Watching a video can take a while; allow the serverless function to run long enough (Vercel).
export const maxDuration = 120;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = videoNotesRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { url, startSeconds, endSeconds } = parsed.data;
  try {
    const notes = await videoToNotes({
      // Rebuilt from the validated video ID, never the raw user string.
      url: parseYouTubeUrl(url)!,
      startSeconds,
      endSeconds,
    });
    return NextResponse.json({ notes });
  } catch (error) {
    console.error("video-notes failed", error);
    if (error instanceof LlmError) {
      return NextResponse.json({ error: error.userMessage }, { status: error.httpStatus });
    }
    return NextResponse.json({ error: "Could not create notes from that video. Try again." }, { status: 502 });
  }
}
