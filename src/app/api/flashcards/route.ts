import { handleStudyRequest } from "@/lib/api-handler";
import { generateFlashcards } from "@/lib/llm/study";

export function POST(request: Request) {
  return handleStudyRequest(request, "flashcards", generateFlashcards);
}
