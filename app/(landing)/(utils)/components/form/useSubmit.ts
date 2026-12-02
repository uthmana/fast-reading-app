import { useCallback, useState } from "react";

const FALLBACK_ERROR = "Bir hata oluştu, lütfen tekrar deneyin.";

/** Posts JSON to `apiPath`; keeps the submitting flag and a Turkish error. */
export function useSubmit(apiPath: string) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submit = useCallback(
    async (payload: Record<string, unknown>): Promise<{ ok: boolean }> => {
      setError("");
      setIsSubmitting(true);
      try {
        const res = await fetch(apiPath, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) return { ok: true };

        const body = await res.json().catch(() => null);
        setError(
          typeof body?.error === "string" && body.error
            ? body.error
            : FALLBACK_ERROR,
        );
        return { ok: false };
      } catch (err) {
        console.error(err);
        setError(FALLBACK_ERROR);
        return { ok: false };
      } finally {
        setIsSubmitting(false);
      }
    },
    [apiPath],
  );

  return { isSubmitting, error, submit };
}
