import { useState } from "react";
import { getErrorMessage } from "../utils/errors";

/**
 * Custom hook that keeps the loading and error state of an AI request.
 *
 *   const ai = useAI();
 *   const text = await ai.run(() => suggestAboutMe(data));
 *
 * run() returns the result, or null if something failed
 * (the message is then available in ai.error).
 */
export function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function run<T>(task: () => Promise<T>): Promise<T | null> {
    setLoading(true);
    setError("");
    try {
      return await task();
    } catch (err) {
      setError(getErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { loading, error, setError, run };
}
