"use client";

import { useState } from "react";
import type { Difficulty } from "@/lib/difficulty";
import type { QuizQuestion, QuizResponse } from "@/lib/study-schemas";
import { useGenerated } from "@/lib/useGenerated";
import Markdown from "./Markdown";
import { cardClass, ErrorBox, Loading } from "./StatusBlock";

export default function QuizPanel({ notes, difficulty }: { notes: string; difficulty: Difficulty }) {
  const { data, error, loading, retry } = useGenerated<QuizResponse>("/api/quiz", notes, difficulty);

  if (loading) return <Loading label="Writing your quiz..." />;
  if (error || !data) return <ErrorBox message={error ?? "No quiz returned."} onRetry={retry} />;
  return <Quiz questions={data.questions} />;
}

interface Result {
  topic: string;
  correct: boolean;
}

function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null); // mcq choice
  const [typed, setTyped] = useState(""); // short-answer text
  const [revealed, setRevealed] = useState(false); // short-answer: model answer shown
  const [results, setResults] = useState<Result[]>([]);

  const q = questions[index];

  function record(correct: boolean) {
    setResults((r) => [...r, { topic: q.topic, correct }]);
  }

  function next() {
    setIndex((i) => i + 1);
    setPicked(null);
    setTyped("");
    setRevealed(false);
  }

  function restart() {
    setIndex(0);
    setResults([]);
    setPicked(null);
    setTyped("");
    setRevealed(false);
  }

  if (!q) return <Summary results={results} onRestart={restart} />;

  const answered = q.type === "mcq" ? picked !== null : revealed;
  const graded = results.length > index; // this question already counted

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
          <div className="h-full bg-indigo-600 transition-all" style={{ width: `${(index / questions.length) * 100}%` }} />
        </div>
        <span className="text-sm text-stone-500">{index + 1} / {questions.length}</span>
      </div>

      <div className={`${cardClass} flex flex-col gap-4`}>
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
          {q.topic} · {q.type === "mcq" ? "Multiple choice" : "Short answer"}
        </p>
        <div className="text-lg font-medium"><Markdown>{q.question}</Markdown></div>

        {q.type === "mcq" ? (
          <div className="flex flex-col gap-2">
            {q.options.map((option, i) => {
              const isAnswer = i === q.answerIndex;
              const isPicked = i === picked;
              let style = "border-stone-300 hover:border-indigo-500 dark:border-stone-700";
              if (picked !== null) {
                if (isAnswer) style = "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100";
                else if (isPicked) style = "border-red-500 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-100";
                else style = "border-stone-200 opacity-60 dark:border-stone-800";
              }
              return (
                <button
                  key={i}
                  disabled={picked !== null}
                  onClick={() => {
                    setPicked(i);
                    record(isAnswer);
                  }}
                  className={`rounded-xl border px-4 py-3 text-left transition ${style}`}
                >
                  <span className="mr-2 font-semibold">{"ABCD"[i]}.</span>
                  {option}
                </button>
              );
            })}
            {picked !== null && (
              <p className="mt-2 rounded-lg bg-stone-100 p-3 text-sm dark:bg-stone-800">
                <strong>{picked === q.answerIndex ? "Correct. " : "Not quite. "}</strong>
                {q.explanation}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <textarea
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              disabled={revealed}
              rows={3}
              placeholder="Type your answer, then check it against the model answer..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50/60 p-3.5 text-stone-900 placeholder:text-stone-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
            />
            {!revealed ? (
              <button onClick={() => setRevealed(true)} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700">
                Show model answer
              </button>
            ) : (
              <>
                <div className="rounded-lg bg-stone-100 p-3 text-sm dark:bg-stone-800">
                  <strong>Model answer: </strong>
                  {q.answer}
                </div>
                {!graded && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm">Did you get it?</span>
                    <button onClick={() => record(true)} className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700">Yes</button>
                    <button onClick={() => record(false)} className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700">Not yet</button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {answered && graded && (
        <button onClick={next} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700">
          {index + 1 === questions.length ? "See results" : "Next question"}
        </button>
      )}
    </div>
  );
}

function Summary({ results, onRestart }: { results: Result[]; onRestart: () => void }) {
  const score = results.filter((r) => r.correct).length;
  const pct = Math.round((score / Math.max(results.length, 1)) * 100);

  // Group by topic: the data behind the "weak topics" tracker.
  const byTopic = new Map<string, { right: number; total: number }>();
  for (const r of results) {
    const t = byTopic.get(r.topic) ?? { right: 0, total: 0 };
    t.total += 1;
    if (r.correct) t.right += 1;
    byTopic.set(r.topic, t);
  }
  const topics = [...byTopic.entries()]
    .map(([topic, { right, total }]) => ({ topic, right, total, accuracy: right / total }))
    .sort((a, b) => a.accuracy - b.accuracy);

  return (
    <div className="flex flex-col gap-4">
      <div className={`${cardClass} text-center`}>
        <p className="text-sm text-stone-500">Your score</p>
        <p className="text-5xl font-bold text-indigo-600 dark:text-indigo-400">{score} / {results.length}</p>
        <p className="mt-1 text-stone-600 dark:text-stone-400">{pct}% correct</p>
      </div>

      <div className={cardClass}>
        <h3 className="mb-3 font-semibold">By topic (weakest first)</h3>
        <ul className="flex flex-col gap-3">
          {topics.map((t) => (
            <li key={t.topic}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{t.topic}{t.accuracy < 0.6 && <span className="ml-2 rounded bg-red-100 px-1.5 py-0.5 text-xs text-red-700">needs work</span>}</span>
                <span className="text-stone-500">{t.right}/{t.total}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                <div className={`h-full ${t.accuracy < 0.6 ? "bg-red-500" : "bg-emerald-500"}`} style={{ width: `${t.accuracy * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <button onClick={onRestart} className="rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3 font-semibold text-indigo-700 hover:bg-indigo-100">
        Retake quiz
      </button>
    </div>
  );
}
