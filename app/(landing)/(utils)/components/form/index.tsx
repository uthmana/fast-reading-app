"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { MdCheckCircle, MdErrorOutline } from "react-icons/md";
import FieldRenderer from "./fieldRenderer";
import { buildInitialValues, buildPayload, isFieldValid } from "./helpers";
import type { FieldChange, FieldValues, FormField } from "./types";
import { useSubmit } from "./useSubmit";

type LandingFormProps = {
  fields: readonly FormField[];
  /** Always sent with the values, e.g. `{ type: "FRANCHISE" }`. */
  extraData?: Record<string, unknown>;
  apiPath: string;
  submitText: string;
  successMessage?: string;
  className?: string;
};

const REQUIRED_MESSAGE = "Bu alan zorunludur.";
const DEFAULT_SUCCESS =
  "Başvurunuz alınmıştır. Sizi en kısa sürede bilgilendireceğiz.";

export default function LandingForm({
  fields,
  extraData,
  apiPath,
  submitText,
  successMessage = DEFAULT_SUCCESS,
  className = "",
}: LandingFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<FieldValues>(() =>
    buildInitialValues(fields),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showRequired, setShowRequired] = useState(false);
  const [sent, setSent] = useState(false);
  const { isSubmitting, error: submitError, submit } = useSubmit(apiPath);

  // Stable identity, so the memoised fields don't re-render on each keystroke.
  const handleChange = useCallback(({ targetValue, inputKey }: FieldChange) => {
    setSent(false);
    setShowRequired(false);
    setValues((prev) => ({ ...prev, [inputKey]: targetValue }));
    setErrors((prev) => {
      if (!(inputKey in prev)) return prev;
      const { [inputKey]: _, ...rest } = prev;
      return rest;
    });
  }, []);

  // The browser validates first (required, email) and fires `invalid` on each
  // failing control; show those messages inline. `invalid` doesn't bubble, so
  // listen in the capture phase.
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const onInvalid = (e: Event) => {
      const el = e.target as HTMLInputElement | null;
      if (!el?.id) return;
      const message = el.validity.valueMissing
        ? REQUIRED_MESSAGE
        : el.validationMessage;
      setShowRequired(true);
      setErrors((prev) =>
        prev[el.id] === message ? prev : { ...prev, [el.id]: message },
      );
    };
    form.addEventListener("invalid", onInvalid, true);
    return () => form.removeEventListener("invalid", onInvalid, true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = fields.filter((f) => !isFieldValid(f, values[f.key]));
    if (invalid.length) {
      setShowRequired(true);
      setErrors(
        Object.fromEntries(invalid.map((f) => [f.key, REQUIRED_MESSAGE])),
      );
      formRef.current
        ?.querySelector<HTMLElement>(`#${CSS.escape(invalid[0].key)}`)
        ?.focus();
      return;
    }

    const { ok } = await submit({
      ...buildPayload(fields, values),
      ...extraData,
    });
    if (ok) {
      setValues(buildInitialValues(fields));
      setErrors({});
      setSent(true);
    }
  };

  return (
    <form
      ref={formRef}
      className={`w-full ${className}`}
      onSubmit={handleSubmit}
    >
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        {fields.map((field) => (
          <FieldRenderer
            key={field.key}
            field={field}
            value={values[field.key] ?? ""}
            error={errors[field.key]}
            onChange={handleChange}
          />
        ))}
      </div>

      {showRequired || submitError ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          <MdErrorOutline
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            {showRequired ? (
              <p>Lütfen zorunlu (*) alanları doğru doldurun.</p>
            ) : null}
            {submitError ? <p>{submitError}</p> : null}
          </div>
        </div>
      ) : null}

      {sent ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
        >
          <MdCheckCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <p>{successMessage}</p>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting || undefined}
        className="mt-6 w-full rounded-lg bg-brand-secondary-300 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-secondary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Gönderiliyor…" : submitText}
      </button>
    </form>
  );
}
