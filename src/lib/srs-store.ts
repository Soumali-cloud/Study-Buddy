import type { SrsState } from "./sm2";

/**
 * Where card progress is saved. For now this is the browser's localStorage so the app works
 * with no login. Design decision: all storage goes through these two functions, so moving to
 * Supabase later means changing this one file, not the flashcard UI.
 */
const KEY = "study-buddy:srs:v1";

export function loadSrs(): Record<string, SrsState> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function saveSrs(all: Record<string, SrsState>): void {
  window.localStorage.setItem(KEY, JSON.stringify(all));
}

/** Stable id for a card, so the same question keeps its schedule across sessions. */
export function cardId(front: string): string {
  let hash = 5381;
  for (const ch of front.trim().toLowerCase()) hash = ((hash << 5) + hash + ch.charCodeAt(0)) | 0;
  return `c${(hash >>> 0).toString(36)}`;
}
