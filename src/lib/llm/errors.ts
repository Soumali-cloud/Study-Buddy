/**
 * An error whose message is safe to show to the user.
 * Design decision: provider errors contain raw vendor JSON (and can hint at internals), so we
 * log those on the server and only send a short, friendly message to the browser.
 */
export class LlmError extends Error {
  constructor(
    public userMessage: string,
    public httpStatus = 502,
    detail?: string,
  ) {
    super(detail ?? userMessage);
    this.name = "LlmError";
  }
}
