/** Turns a rejected backend call (French string) or an Error into a displayable message. */
export function describeError(error: unknown): string {
  return typeof error === "string" ? error : error instanceof Error ? error.message : String(error);
}
