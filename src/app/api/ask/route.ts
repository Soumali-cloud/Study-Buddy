import { handleRequest } from "@/lib/api-handler";
import { answerQuestion } from "@/lib/llm/ask";
import { askRequestSchema } from "@/lib/schemas";

export function POST(request: Request) {
  return handleRequest(request, "ask", askRequestSchema, async ({ notes, difficulty, history, question }) => ({
    answer: await answerQuestion(notes, difficulty, history, question),
  }));
}
