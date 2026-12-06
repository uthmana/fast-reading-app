import { FormEvent, useCallback, useState } from "react";

const SAVE_FAILED = "Kaydedilemedi. Lütfen tekrar deneyin.";
const NETWORK_FAILED =
  "Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.";

/**
 * Submits a formBuilder form as JSON. `resError` is always a string (the
 * API's `error`, or a Turkish fallback) and the submit button is always
 * released, whatever the response.
 */
export const useFormHandler = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resError, setResError] = useState("");
  /** Per-field messages from the API (e.g. a username already taken). */
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>();
  const [response, setResponse] = useState({} as Response);

  /** Clear the last error, e.g. when the popup opens for another record. */
  const resetError = useCallback(() => {
    setResError("");
    setFieldErrors(undefined);
  }, []);

  const handleFormSubmit = async ({
    values,
    apiPath,
    method,
    callback,
  }: {
    values: { isValid: boolean; formData: any; event: FormEvent };
    apiPath: string;
    method: string;
    callback: any;
  }) => {
    const { isValid, formData, event } = values;
    event.preventDefault();
    setResError("");
    setFieldErrors(undefined);
    // The form shows its own "required fields" message.
    if (!isValid) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(apiPath, {
        method: method || "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      let restData: any = null;
      try {
        restData = await res.json();
      } catch {
        // Not JSON (e.g. an HTML error page).
      }

      if (res.ok && !restData?.error) {
        setResponse(restData);
        if (callback) callback({ ...restData, ok: res.ok });
        return;
      }

      console.error(restData ?? res.status);
      if (restData?.fields && typeof restData.fields === "object") {
        setFieldErrors(restData.fields);
      }
      setResError(
        typeof restData?.error === "string" && restData.error
          ? restData.error
          : SAVE_FAILED,
      );
    } catch (error) {
      console.error(error);
      setResError(NETWORK_FAILED);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isSubmitting,
    resError,
    fieldErrors,
    resetError,
    response,
    handleFormSubmit,
  };
};
