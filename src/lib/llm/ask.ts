import type { Difficulty } from "@/lib/difficulty";
import { buildAskSystemPrompt, buildAskUserPrompt, type ChatTurn } from "./prompts";
import { complete } from "./providers";

export function answerQuestion(notes: string, difficulty: Difficulty, history: ChatTurn[], question: string): Promise<string> {
  return complete({
    system: buildAskSystemPrompt(difficulty),
    user: buildAskUserPrompt(notes, history, question),
    maxTokens: 800,
  });
}
