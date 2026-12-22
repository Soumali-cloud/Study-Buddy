"use client";

import { useState } from "react";
import { parseTimestamp } from "@/lib/youtube";
import Markdown from "./Markdown";
import { cardClass, inputClass, primaryButton, secondaryButton } from "./ui";

interface Props {
  /** Called when the student accepts the generated notes as their study notes. */
  onUseNotes: (notes: string) => void;
}

export default function VideoInput({ onUseNotes }: Props) {
  const [url, setUrl] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotes("");

    // Times are optional. Empty means "from the start" / "to the end".
    const startSeconds = start.trim() ? parseTimestamp(start) : undefined;
    const endSeconds = end.trim() ? parseTimestamp(end) : undefined;
    if (startSeconds === null || endSeconds === null) {
      setError("Use times like 90, 1:30 or 1:02:30.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/video-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, startSeconds, endSeconds }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setNotes(data.notes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-sm font-medium">
          YouTube link
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className={inputClass}
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-2 text-sm font-medium">
            <span>Start at <span className="font-normal text-stone-400">(optional)</span></span>
            <input value={start} onChange={(e) => setStart(e.target.value)} placeholder="0:00" className={inputClass} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-medium">
            <span>End at <span className="font-normal text-stone-400">(optional)</span></span>
            <input value={end} onChange={(e) => setEnd(e.target.value)} placeholder="e.g. 45:00" className={inputClass} />
          </label>
        </div>
        <p className="text-xs text-stone-500">
          Public videos only. For long lectures, pick a section: it is faster and uses less of the free AI quota.
        </p>

        <button type="submit" disabled={loading || !url.trim()} className={primaryButton}>
          {loading ? "Watching the video... (can take a minute)" : "Make notes from video"}
        </button>
      </form>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {notes && (
        <>
          <article className={cardClass}>
            <Markdown>{notes}</Markdown>
          </article>
          <button type="button" onClick={() => onUseNotes(notes)} className={secondaryButton}>
            Start studying with these notes →
          </button>
        </>
      )}
    </div>
  );
}
