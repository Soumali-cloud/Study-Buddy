"use client";

import { DIFFICULTIES, DIFFICULTY_LABELS, type Difficulty } from "@/lib/difficulty";

export default function DifficultySlider({ value, onChange }: { value: Difficulty; onChange: (d: Difficulty) => void }) {
  return (
    <label className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-stone-50/60 p-4 text-sm font-medium">
      <span className="flex items-center justify-between">
        <span>Difficulty</span>
        <span className="rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-semibold text-indigo-700">{DIFFICULTY_LABELS[value]}</span>
      </span>
      <input
        type="range"
        min={0}
        max={DIFFICULTIES.length - 1}
        step={1}
        value={DIFFICULTIES.indexOf(value)}
        onChange={(e) => onChange(DIFFICULTIES[Number(e.target.value)])}
        className="accent-indigo-600"
      />
      <span className="flex justify-between text-xs font-normal text-stone-500">
        <span>Beginner</span>
        <span>Intermediate</span>
        <span>Exam-level</span>
      </span>
    </label>
  );
}
