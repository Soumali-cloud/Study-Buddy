"use client";

import { useRef, useState } from "react";
import type { Difficulty } from "@/lib/difficulty";
import { MAX_HISTORY_TURNS, MAX_QUESTION_CHARS } from "@/lib/schemas";
import Markdown from "./Markdown";
import { cardClass, inputClass, primaryButton } from "./ui";

interface Message {
  role: "user" | "assistant";
  content: string;
}

// These ARE buttons (they send a question), so they are styled as buttons.
const SUGGESTIONS = [
  "What are the 3 most important points?",
  "Explain the hardest idea in simpler words.",
  "Give me a real-life example.",
];

/**
 * Chat grounded in the student's notes. The server re-sends the notes with every question,
 * so answers stay tied to what the student is studying rather than to the model's memory.
 */
export default function AskPanel({ notes, difficulty }: { notes: string; difficulty: Difficulty }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  async function ask(question: string) {
    const q = question.trim();
    if (q.length < 3 || loading) return;

    const history = messages.slice(-MAX_HISTORY_TURNS);
    setMessages((m) => [...m, { role: "user", content: q }]);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes, difficulty, question: q, history }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setMessages((m) => [...m, { role: "assistant", content: data.answer }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
      // Wait a tick so the new message is in the DOM before scrolling to it.
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {messages.length === 0 ? (
        <div className={`${cardClass} flex flex-col gap-4`}>
          <div>
            <p className="font-semibold">Ask anything about your notes</p>
            <p className="text-sm text-stone-500">Answers are based on the notes you are studying. Try one of these:</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => ask(s)}
                className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-left text-sm font-medium text-indigo-700 transition hover:bg-indigo-100"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ul className="flex flex-col gap-3" aria-live="polite">
          {messages.map((m, i) => (
            <li
              key={i}
              className={
                m.role === "user"
                  ? "max-w-[85%] self-end rounded-2xl rounded-br-md bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-white shadow-md shadow-indigo-200"
                  : `${cardClass} max-w-full self-start rounded-bl-md py-4`
              }
            >
              {m.role === "user" ? m.content : <Markdown>{m.content}</Markdown>}
            </li>
          ))}
          {loading && (
            <li role="status" className={`${cardClass} flex items-center gap-3 self-start rounded-bl-md py-4 text-stone-500`}>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
              Thinking...
            </li>
          )}
        </ul>
      )}

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div ref={bottomRef} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={MAX_QUESTION_CHARS}
          placeholder="Ask a question about your notes..."
          aria-label="Your question"
          className={inputClass}
        />
        <button type="submit" disabled={loading || input.trim().length < 3} className={`${primaryButton} shrink-0`}>
          Ask
        </button>
      </form>
    </div>
  );
}
