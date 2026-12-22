"use client";

import { useState } from "react";
import { DIFFICULTY_LABELS, type Difficulty } from "@/lib/difficulty";
import DifficultySlider from "./DifficultySlider";
import AskPanel from "./AskPanel";
import ExplainPanel from "./ExplainPanel";
import FlashcardPanel from "./FlashcardPanel";
import QuizPanel from "./QuizPanel";
import { inputClass, primaryButton, tabClass, tabTrack } from "./ui";
import VideoInput from "./VideoInput";

type Source = "video" | "text";
type Tab = "explain" | "flashcards" | "quiz" | "ask";

const SOURCES: { id: Source; label: string }[] = [
  { id: "video", label: "YouTube video" },
  { id: "text", label: "Paste notes" },
];

const TABS: { id: Tab; label: string }[] = [
  { id: "explain", label: "Explanation" },
  { id: "flashcards", label: "Flashcards" },
  { id: "quiz", label: "Quiz" },
  { id: "ask", label: "Ask" },
];

const MIN_NOTES_CHARS = 20;

/**
 * Two stages. Stage 1: get notes (from a video or pasted). Stage 2: study them.
 * Design decision: every input type ends up as one `notes` string, so adding PDF or photo
 * input later changes only stage 1.
 */
export default function StudyApp() {
  const [difficulty, setDifficulty] = useState<Difficulty>("intermediate");
  // YouTube is the default: it is the headline feature.
  const [source, setSource] = useState<Source>("video");
  const [draft, setDraft] = useState("");
  const [notes, setNotes] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("explain");
  // Tabs load lazily on first visit (saves free-tier AI quota), then stay mounted so nothing reloads.
  const [visited, setVisited] = useState<Set<Tab>>(new Set(["explain"]));

  function startStudying(text: string) {
    setNotes(text);
    setTab("explain");
    setVisited(new Set(["explain"]));
  }

  function openTab(next: Tab) {
    setTab(next);
    setVisited((v) => new Set(v).add(next));
  }

  if (notes === null) {
    return (
      <div className="flex flex-col gap-6">
        <div role="tablist" className={tabTrack}>
          {SOURCES.map(({ id, label }) => (
            <button key={id} role="tab" aria-selected={source === id} className={tabClass(source === id)} onClick={() => setSource(id)}>
              {label}
            </button>
          ))}
        </div>

        <DifficultySlider value={difficulty} onChange={setDifficulty} />

        {source === "video" ? (
          <VideoInput onUseNotes={startStudying} />
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              startStudying(draft.trim());
            }}
            className="flex flex-col gap-4"
          >
            <label className="flex flex-col gap-2 text-sm font-medium">
              Paste your lecture notes
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={9}
                placeholder="e.g. Binary search halves the search space each step, so it runs in O(log n)..."
                className={inputClass}
              />
            </label>
            <button type="submit" disabled={draft.trim().length < MIN_NOTES_CHARS} className={primaryButton}>
              Start studying
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <button onClick={() => setNotes(null)} className="text-sm font-medium text-indigo-600 hover:underline">
          ← New notes
        </button>
        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
          {DIFFICULTY_LABELS[difficulty]}
        </span>
      </div>

      <div role="tablist" className={tabTrack}>
        {TABS.map(({ id, label }) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tabClass(tab === id)} onClick={() => openTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {visited.has("explain") && <div hidden={tab !== "explain"}><ExplainPanel notes={notes} difficulty={difficulty} /></div>}
      {visited.has("flashcards") && <div hidden={tab !== "flashcards"}><FlashcardPanel notes={notes} difficulty={difficulty} /></div>}
      {visited.has("quiz") && <div hidden={tab !== "quiz"}><QuizPanel notes={notes} difficulty={difficulty} /></div>}
      {visited.has("ask") && <div hidden={tab !== "ask"}><AskPanel notes={notes} difficulty={difficulty} /></div>}
    </div>
  );
}
