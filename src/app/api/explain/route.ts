import { handleStudyRequest } from "@/lib/api-handler";
import { explainNotes } from "@/lib/llm/explain";

/** The LLM is only ever called from server routes, so the API key never reaches the browser. */
export function POST(request: Request) {
  return handleStudyRequest(request, "explain", async (notes, difficulty) => ({
    explanation: await explainNotes(notes, difficulty),
  }));
}
