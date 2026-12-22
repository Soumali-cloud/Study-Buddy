"use client";

import { useEffect, useState } from "react";
import type { Difficulty } from "@/lib/difficulty";

interface State<T> {
  data?: T;
  error?: string;
  loading: boolean;
}

/**
 * Fetches generated study material (explanation, flashcards or quiz) for a set of notes.
 * Design decision: one small hook shared by all three panels, instead of three copies of
 * fetch/loading/error code.
 */
export function useGenerated<T>(endpoint: string, notes: string, difficulty: Difficulty) {
  const [state, setState] = useState<State<T>>({ loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes, difficulty }),
    })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Something went wrong.");
        if (!cancelled) setState({ data: body as T, loading: false });
      })
      .catch((err: unknown) => {
        if (!cancelled) setState({ error: err instanceof Error ? err.message : "Something went wrong.", loading: false });
      });

    // Ignore the response if the panel unmounts or the user retries before it arrives.
    return () => {
      cancelled = true;
    };
  }, [endpoint, notes, difficulty, attempt]);

  function retry() {
    setState({ loading: true });
    setAttempt((n) => n + 1);
  }

  return { ...state, retry };
}
