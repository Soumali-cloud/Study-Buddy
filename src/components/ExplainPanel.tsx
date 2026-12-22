"use client";

import type { Difficulty } from "@/lib/difficulty";
import { useGenerated } from "@/lib/useGenerated";
import Markdown from "./Markdown";
import { cardClass, ErrorBox, Loading } from "./StatusBlock";

export default function ExplainPanel({ notes, difficulty }: { notes: string; difficulty: Difficulty }) {
  const { data, error, loading, retry } = useGenerated<{ explanation: string }>("/api/explain", notes, difficulty);

  if (loading) return <Loading label="Writing your explanation..." />;
  if (error || !data) return <ErrorBox message={error ?? "No explanation returned."} onRetry={retry} />;
  return (
    <article className={cardClass}>
      <Markdown>{data.explanation}</Markdown>
    </article>
  );
}
