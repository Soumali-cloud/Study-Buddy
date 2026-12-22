"use client";

import { useState } from "react";
import type { Difficulty } from "@/lib/difficulty";
import { formatInterval, isDue, newCardState, sm2, type Quality, type SrsState } from "@/lib/sm2";
import { cardId, loadSrs, saveSrs } from "@/lib/srs-store";
import type { Flashcard, FlashcardsResponse } from "@/lib/study-schemas";
import { useGenerated } from "@/lib/useGenerated";
import Markdown from "./Markdown";
import { cardClass, ErrorBox, Loading } from "./StatusBlock";

export default function FlashcardPanel({ notes, difficulty }: { notes: string; difficulty: Difficulty }) {
  const { data, error, loading, retry } = useGenerated<FlashcardsResponse>("/api/flashcards", notes, difficulty);

  if (loading) return <Loading label="Making your flashcards..." />;
  if (error || !data) return <ErrorBox message={error ?? "No flashcards returned."} onRetry={retry} />;
  // Deck only mounts once cards exist, so it can safely read localStorage when it first renders.
  return <Deck cards={data.cards} />;
}

// Buttons map onto SM-2's 0-5 quality scale.
const RATINGS: { label: string; quality: Quality; style: string }[] = [
  { label: "Again", quality: 1, style: "bg-red-600 hover:bg-red-700" },
  { label: "Hard", quality: 3, style: "bg-amber-600 hover:bg-amber-700" },
  { label: "Good", quality: 4, style: "bg-emerald-600 hover:bg-emerald-700" },
  { label: "Easy", quality: 5, style: "bg-sky-600 hover:bg-sky-700" },
];

function Deck({ cards }: { cards: Flashcard[] }) {
  const [srs, setSrs] = useState<Record<string, SrsState>>(loadSrs);
  // Queue of card ids still to review this session: unseen cards plus cards that are due.
  const [queue, setQueue] = useState<string[]>(() => {
    const saved = loadSrs();
    const now = new Date();
    return cards.map((c) => cardId(c.front)).filter((id) => isDue(saved[id], now));
  });
  const [showBack, setShowBack] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  const byId = new Map(cards.map((c) => [cardId(c.front), c]));
  const currentId = queue[0];
  const card = currentId ? byId.get(currentId) : undefined;

  function rate(quality: Quality) {
    if (!currentId) return;
    const now = new Date();
    const next = sm2(srs[currentId] ?? newCardState(now), quality, now);
    const updated = { ...srs, [currentId]: next };
    setSrs(updated);
    saveSrs(updated);
    setReviewed((n) => n + 1);
    setShowBack(false);
    // A forgotten card comes back at the end of this session, until you get it right.
    setQueue((q) => (quality < 3 ? [...q.slice(1), currentId] : q.slice(1)));
  }

  if (!card) {
    const nextDue = [...byId.keys()]
      .map((id) => srs[id]?.due)
      .filter(Boolean)
      .sort()[0];
    return (
      <div className={`${cardClass} flex flex-col gap-2 text-center`}>
        <p className="text-2xl font-semibold">All caught up 🎉</p>
        <p className="text-stone-600 dark:text-stone-400">
          You reviewed {reviewed} card{reviewed === 1 ? "" : "s"} this session.
          {nextDue && ` Next review: ${new Date(nextDue).toLocaleDateString()}.`}
        </p>
        <p className="text-sm text-stone-500">Cards reappear just before you would forget them (SM-2 spaced repetition).</p>
      </div>
    );
  }

  const now = new Date();
  const state = srs[currentId] ?? newCardState(now);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-stone-500 dark:text-stone-400">
        {queue.length} card{queue.length === 1 ? "" : "s"} left · {byId.size} in deck
      </p>

      <div className={`${cardClass} flex min-h-52 flex-col justify-center gap-4`}>
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">Question</p>
        <div className="text-lg"><Markdown>{card.front}</Markdown></div>
        {showBack && (
          <>
            <hr className="border-stone-200 dark:border-stone-700" />
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">Answer</p>
            <Markdown>{card.back}</Markdown>
          </>
        )}
      </div>

      {!showBack ? (
        <button
          onClick={() => setShowBack(true)}
          className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
        >
          Show answer
        </button>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {RATINGS.map(({ label, quality, style }) => (
            <button key={label} onClick={() => rate(quality)} className={`flex flex-col items-center rounded-xl px-2 py-3 font-semibold text-white shadow-sm ${style}`}>
              {label}
              {/* Shows when you'd see the card again: the visible output of the SM-2 algorithm. */}
              <span className="text-xs font-normal opacity-90">{formatInterval(sm2(state, quality, now).interval)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
