/** Turns anything thrown into a message that is safe to show the user. */
export function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Something went wrong. Try again.";
}
