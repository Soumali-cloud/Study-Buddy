import { handleRequest } from "@/lib/api-handler";
import { videoToNotes } from "@/lib/llm/video";
import { videoNotesRequestSchema } from "@/lib/schemas";
import { parseYouTubeUrl } from "@/lib/youtube";

// Watching a video can take a while; allow the serverless function to run long enough (Vercel).
export const maxDuration = 120;

export function POST(request: Request) {
  return handleRequest(
    request,
    "video-notes",
    videoNotesRequestSchema,
    async ({ url, startSeconds, endSeconds }) => ({
      notes: await videoToNotes({
        // Rebuilt from the validated video ID, never the raw user string.
        url: parseYouTubeUrl(url)!,
        startSeconds,
        endSeconds,
      }),
    }),
    { bucket: "video" },
  );
}
