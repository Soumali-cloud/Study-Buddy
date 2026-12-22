import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { LlmError } from "@/lib/llm/errors";
import { explainRequestSchema } from "@/lib/schemas";
import type { Difficulty } from "@/lib/difficulty";

/**
 * Shared plumbing for every "notes in, study material out" route: parse + validate the body,
 * run the generator, and turn failures into safe messages. One place to add rate limiting later.
 */
export async function handleRequest<Input, Output extends object>(
  request: Request,
  label: string,
  schema: ZodType<Input>,
  run: (input: Input) => Promise<Output>,
) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  try {
    return NextResponse.json(await run(parsed.data));
  } catch (error) {
    console.error(`${label} failed`, error);
    if (error instanceof LlmError) {
      return NextResponse.json({ error: error.userMessage }, { status: error.httpStatus });
    }
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 502 });
  }
}

/** The common case: a request that is just `{ notes, difficulty }`. */
export function handleStudyRequest<Output extends object>(
  request: Request,
  label: string,
  run: (notes: string, difficulty: Difficulty) => Promise<Output>,
) {
  return handleRequest(request, label, explainRequestSchema, ({ notes, difficulty }) => run(notes, difficulty));
}
