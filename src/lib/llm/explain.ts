import type { Difficulty } from "@/lib/difficulty";
import { buildExplainSystemPrompt, buildExplainUserPrompt } from "./prompts";
import { complete } from "./providers";

export function explainNotes(notes: string, difficulty: Difficulty): Promise<string> {
  return complete({
    system: buildExplainSystemPrompt(difficulty),
    user: buildExplainUserPrompt(notes),
  });
}
