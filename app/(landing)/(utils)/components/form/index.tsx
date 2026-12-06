"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MdCheckCircle, MdErrorOutline } from "react-icons/md";
import FieldRenderer from "./fieldRenderer";
import { buildInitialValues, buildPayload, isFieldValid } from "./helpers";
import type { FieldChange, FieldValues, FormField } from "./types";
import { useSubmit } from "./useSubmit";
import { errorTextClass } from "./formInputs/styles";
import { KVKK_NOTICE_PATH } from "../../constants/landingContent";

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
const KVKK_ID = "kvkkAcknowledged";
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
  // Every public form shows the KVKK notice; the API refuses without this.
  const [kvkkAcknowledged, setKvkkAcknowledged] = useState(false);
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
    if (!kvkkAcknowledged) {
      setShowRequired(true);
      setErrors((prev) => ({ ...prev, [KVKK_ID]: REQUIRED_MESSAGE }));
    }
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
    if (!kvkkAcknowledged) {
      formRef.current?.querySelector<HTMLElement>(`#${KVKK_ID}`)?.focus();
      return;
    }

    const { ok } = await submit({
      ...buildPayload(fields, values),
      ...extraData,
      kvkkAcknowledged: true,
    });
    if (ok) {
      setValues(buildInitialValues(fields));
      setKvkkAcknowledged(false);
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

      <div className="mt-5">
        <label
          htmlFor={KVKK_ID}
          className="flex items-start gap-2.5 text-sm leading-relaxed text-gray-700"
        >
          <input
            id={KVKK_ID}
            type="checkbox"
            required
            checked={kvkkAcknowledged}
            onChange={(e) => {
              setKvkkAcknowledged(e.target.checked);
              setSent(false);
              setShowRequired(false);
              setErrors((prev) => {
                if (!(KVKK_ID in prev)) return prev;
                const { [KVKK_ID]: _, ...rest } = prev;
                return rest;
              });
            }}
            aria-invalid={errors[KVKK_ID] ? true : undefined}
            aria-describedby={errors[KVKK_ID] ? `${KVKK_ID}-error` : undefined}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 accent-brand-secondary-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2"
          />
          <span>
            Kişisel verilerimin işlenmesine ilişkin{" "}
            <Link
              href={KVKK_NOTICE_PATH}
              target="_blank"
              className="font-semibold text-brand-primary-100 underline underline-offset-2 hover:text-brand-secondary-300"
            >
              KVKK Aydınlatma Metni
            </Link>
            &apos;ni okudum.
            <span
              className={kvkkAcknowledged ? "text-gray-400" : "text-red-500"}
              aria-hidden="true"
            >
              {" "}
              *
            </span>
          </span>
        </label>
        {errors[KVKK_ID] ? (
          <p id={`${KVKK_ID}-error`} className={`pl-6 ${errorTextClass}`}>
            {errors[KVKK_ID]}
          </p>
        ) : null}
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
