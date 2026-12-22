import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import type { Difficulty } from "@/lib/difficulty";
import { LlmError } from "@/lib/llm/errors";
import { checkRateLimit, rateLimitMessage, type Bucket } from "@/lib/rate-limit-config";
import { explainRequestSchema } from "@/lib/schemas";

/**
 * Shared plumbing for every AI route: validate the body, enforce the rate limit, run the
 * generator, and turn failures into safe messages. One place, so no route can forget the limit.
 * Order matters: invalid requests are rejected first and do not use up the visitor's allowance.
 */
export async function handleRequest<Input, Output extends object>(
  request: Request,
  label: string,
  schema: ZodType<Input>,
  run: (input: Input) => Promise<Output>,
  options: { bucket?: Bucket } = {},
) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const limit = checkRateLimit(request, options.bucket);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: rateLimitMessage(limit.retryAfterSeconds) },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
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
