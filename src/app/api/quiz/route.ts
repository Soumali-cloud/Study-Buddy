import { handleStudyRequest } from "@/lib/api-handler";
import { generateQuiz } from "@/lib/llm/study";

export function POST(request: Request) {
  return handleStudyRequest(request, "quiz", generateQuiz);
}
