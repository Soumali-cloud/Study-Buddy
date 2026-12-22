import { describe, expect, it } from "vitest";
import { formatInterval, isDue, MIN_EASE, newCardState, sm2 } from "./sm2";

const now = new Date("2026-01-01T12:00:00Z");
const DAY = 24 * 60 * 60 * 1000;

describe("sm2", () => {
  it("schedules a first successful review for 1 day", () => {
    const next = sm2(newCardState(now), 4, now);
    expect(next.interval).toBe(1);
    expect(next.repetitions).toBe(1);
    expect(new Date(next.due).getTime()).toBe(now.getTime() + DAY);
  });

  it("schedules the second successful review for 6 days", () => {
    const second = sm2(sm2(newCardState(now), 4, now), 4, now);
    expect(second.interval).toBe(6);
    expect(second.repetitions).toBe(2);
  });

  it("then multiplies the interval by the ease factor", () => {
    let s = newCardState(now);
    for (let i = 0; i < 3; i++) s = sm2(s, 4, now);
    expect(s.interval).toBe(Math.round(6 * 2.5)); // ease stays 2.5 for "good"
  });

  it("changes ease by +0.1 / 0 / -0.14 for easy / good / hard", () => {
    const base = newCardState(now);
    expect(sm2(base, 5, now).ease).toBeCloseTo(2.6);
    expect(sm2(base, 4, now).ease).toBeCloseTo(2.5);
    expect(sm2(base, 3, now).ease).toBeCloseTo(2.36);
  });

  it("resets progress when the card is forgotten but keeps the ease", () => {
    let s = newCardState(now);
    for (let i = 0; i < 4; i++) s = sm2(s, 5, now);
    const forgotten = sm2(s, 1, now);
    expect(forgotten.repetitions).toBe(0);
    expect(forgotten.interval).toBe(1);
    expect(forgotten.ease).toBe(s.ease);
  });

  it("never lets the ease drop below the minimum", () => {
    let s = newCardState(now);
    for (let i = 0; i < 30; i++) s = sm2(s, 3, now);
    expect(s.ease).toBe(MIN_EASE);
  });

  it("does not mutate the input state", () => {
    const base = newCardState(now);
    const copy = { ...base };
    sm2(base, 5, now);
    expect(base).toEqual(copy);
  });
});

describe("isDue", () => {
  it("treats unseen cards as due", () => {
    expect(isDue(undefined, now)).toBe(true);
  });

  it("is due only once the date has arrived", () => {
    const s = sm2(newCardState(now), 4, now);
    expect(isDue(s, now)).toBe(false);
    expect(isDue(s, new Date(now.getTime() + DAY))).toBe(true);
  });
});

describe("formatInterval", () => {
  it.each([
    [1, "1d"],
    [6, "6d"],
    [60, "2mo"],
    [400, "1.1y"],
  ])("formats %i days as %s", (days, label) => {
    expect(formatInterval(days)).toBe(label);
  });
});
