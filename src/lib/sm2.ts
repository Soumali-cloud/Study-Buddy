/**
 * SM-2 spaced repetition (the algorithm behind Anki's classic scheduler).
 * Design decision: a pure function with no database, clock or UI inside. The current time is
 * passed in, so every behaviour is unit-testable and the same code can run on the server later.
 */
export interface SrsState {
  /** "Ease factor": how quickly the interval grows. Starts at 2.5, never below 1.3. */
  ease: number;
  /** Days until the next review. */
  interval: number;
  /** Number of successful reviews in a row. */
  repetitions: number;
  /** ISO timestamp when the card is next due. */
  due: string;
}

/** 0-2 = forgot, 3 = hard, 4 = good, 5 = easy (SM-2 uses a 0-5 scale). */
export type Quality = 0 | 1 | 2 | 3 | 4 | 5;

export const MIN_EASE = 1.3;
const DAY_MS = 24 * 60 * 60 * 1000;

export function newCardState(now: Date): SrsState {
  return { ease: 2.5, interval: 0, repetitions: 0, due: now.toISOString() };
}

export function sm2(state: SrsState, quality: Quality, now: Date): SrsState {
  let { ease, interval, repetitions } = state;

  if (quality < 3) {
    // Forgot it: start over, and see it again tomorrow. Ease is left unchanged (as in the original SM-2).
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.round(interval * ease);
    repetitions += 1;
    ease = Math.max(MIN_EASE, ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  }

  return { ease, interval, repetitions, due: new Date(now.getTime() + interval * DAY_MS).toISOString() };
}

export function isDue(state: SrsState | undefined, now: Date): boolean {
  return !state || new Date(state.due).getTime() <= now.getTime();
}

export function formatInterval(days: number): string {
  if (days < 30) return `${days}d`;
  if (days < 365) return `${Math.round(days / 30)}mo`;
  return `${(days / 365).toFixed(1)}y`;
}
