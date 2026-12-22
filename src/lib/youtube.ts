const VIDEO_ID = /^[\w-]{11}$/;

/**
 * Accepts the common YouTube link shapes and returns ONE canonical URL, or null.
 * Design decision: we never forward the user's raw string to the LLM provider. Rebuilding
 * the URL from a validated 11-character ID means only real YouTube video links can get through.
 */
export function parseYouTubeUrl(input: string): string | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.replace(/^(www\.|m\.)/, "");
  let id: string | null = null;

  if (host === "youtu.be") {
    id = url.pathname.slice(1).split("/")[0];
  } else if (host === "youtube.com") {
    if (url.pathname === "/watch") id = url.searchParams.get("v");
    else {
      const match = url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/);
      id = match ? match[1] : null;
    }
  }

  return id && VIDEO_ID.test(id) ? `https://www.youtube.com/watch?v=${id}` : null;
}

/** Turns "90", "1:30" or "1:02:30" into seconds. Returns null if it isn't a valid time. */
export function parseTimestamp(input: string): number | null {
  const parts = input.trim().split(":");
  if (parts.length === 0 || parts.length > 3 || parts.some((p) => !/^\d+$/.test(p))) return null;
  return parts.map(Number).reduce((total, n) => total * 60 + n, 0);
}
