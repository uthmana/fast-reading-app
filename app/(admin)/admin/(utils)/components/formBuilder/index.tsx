"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { MdErrorOutline, MdKeyboardArrowDown } from "react-icons/md";
import Button from "./button/button";
import FieldRenderer from "./fieldRenderer";
import formFields from "./formFields";
import {
  buildInitialOptionIds,
  buildInitialValues,
  buildPayload,
  isFieldValid,
} from "./helpers";
import type { FieldChange, FieldValues, FormField, OptionIds } from "./types";
import useScrollHint from "./useScrollHint";

type FormId = keyof typeof formFields;

type FormBuilderProps = {
  id: FormId;
  data?: any;
  formTitle?: string;
  isSubmitting?: boolean;
  resError?: string;
  /** Per-field messages from the API, shown under those fields. */
  fieldErrors?: Record<string, string>;
  className?: string;
  onSubmit: (args: {
    isValid: boolean;
    formData: any;
    event: React.FormEvent;
  }) => void;
  submitBtnProps?: {
    text: string;
    type: "button" | "submit" | "reset";
  };
};

const REQUIRED_MESSAGE = "Bu alan zorunludur.";

type Group = { section?: string; fields: FormField[] };

/** Splits fields into runs that share a `section`, for the headings. */
function groupBySection(fields: readonly FormField[]): Group[] {
  const groups: Group[] = [];
  for (const field of fields) {
    const last = groups[groups.length - 1];
    if (last && (!field.section || field.section === last.section)) {
      last.fields.push(field);
    } else {
      groups.push({ section: field.section, fields: [field] });
    }
  }
  return groups;
}

export default function FormBuilder({
  onSubmit,
  data,
  id,
  formTitle,
  isSubmitting,
  resError,
  fieldErrors,
  className = "",
  submitBtnProps,
}: FormBuilderProps) {
  const fields: readonly FormField[] = formFields[id];
  const formRef = useRef<HTMLFormElement>(null);

  const [values, setValues] = useState<FieldValues>(() =>
    buildInitialValues(fields, data),
  );
  const [optionIds, setOptionIds] = useState<OptionIds>(() =>
    buildInitialOptionIds(fields, buildInitialValues(fields, data)),
  );
  const [isFormTouched, setIsFormTouched] = useState(false);
  const [isFormValid, setIsFormValid] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Messages the API sent for particular fields (e.g. a username already
  // taken) join the field errors; editing a field clears its own.
  const [shownFieldErrors, setShownFieldErrors] = useState(fieldErrors);
  if (shownFieldErrors !== fieldErrors) {
    setShownFieldErrors(fieldErrors);
    if (fieldErrors) setErrors((prev) => ({ ...prev, ...fieldErrors }));
  }
  useEffect(() => {
    const first = fields.find((f) => fieldErrors?.[f.key]);
    if (!first) return;
    formRef.current
      ?.querySelector<HTMLElement>(`#${CSS.escape(first.key)}`)
      ?.focus();
  }, [fieldErrors, fields]);

  const groups = useMemo(() => groupBySection(fields), [fields]);
  const { showHint, scrollDown } = useScrollHint(formRef);

  /** Select key → name of the select it depends on, for the placeholder. */
  const parentNames = useMemo(() => {
    const names: Record<string, string> = {};
    for (const f of fields) {
      if (f.type === "select" && f.dependentKey) names[f.dependentKey] = f.name;
    }
    return names;
  }, [fields]);

  // Stable identity, so the memoised fields don't re-render on each keystroke.
  const handleChange = useCallback(
    ({ targetValue, inputKey }: FieldChange) => {
      setIsFormTouched(true);
      setIsFormValid(true);
      setValues((prev) => ({ ...prev, [inputKey]: targetValue }));
      setErrors((prev) => {
        if (!(inputKey in prev)) return prev;
        const { [inputKey]: _, ...rest } = prev;
        return rest;
      });

      const field = fields.find((f) => f.key === inputKey);
      const dependentKey =
        field?.type === "select" ? field.dependentKey : undefined;
      if (dependentKey) {
        setOptionIds((prev) => ({
          ...prev,
          [dependentKey]: parseInt(targetValue),
        }));
      }
    },
    [fields],
  );

  // The browser validates first (required, email, min) and fires `invalid`
  // on each failing control; mark those fields too. `invalid` doesn't bubble,
  // so listen in the capture phase.
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const onInvalid = (e: Event) => {
      const el = e.target as HTMLInputElement | null;
      if (!el?.id) return;
      const message = el.validity.valueMissing
        ? REQUIRED_MESSAGE
        : el.validationMessage;
      setErrors((prev) =>
        prev[el.id] === message ? prev : { ...prev, [el.id]: message },
      );
    };
    form.addEventListener("invalid", onInvalid, true);
    return () => form.removeEventListener("invalid", onInvalid, true);
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    const invalid = fields.filter((f) => !isFieldValid(f, values[f.key]));
    const isValid = invalid.length === 0;

    onSubmit({
      isValid,
      formData: {
        ...(data ? data : {}),
        ...(isFormTouched ? buildPayload(fields, values) : data),
      },
      event: e,
    });

    setIsFormValid(isValid);
    setErrors(
      Object.fromEntries(invalid.map((f) => [f.key, REQUIRED_MESSAGE])),
    );
    if (!isValid) {
      formRef.current
        ?.querySelector<HTMLElement>(`#${CSS.escape(invalid[0].key)}`)
        ?.focus();
    }
  };

  return (
    <form
      ref={formRef}
      autoComplete="off"
      className={`w-full overflow-y-auto ${className}`}
      onSubmit={handleFormSubmit}
    >
      {formTitle ? (
        <h2 className="mb-5 font-oswald text-xl font-semibold text-brand-primary-200">
          {formTitle}
        </h2>
      ) : null}

      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        {groups.map((group, groupIdx) => (
          <React.Fragment key={`group-${groupIdx}`}>
            {group.section ? (
              <h3
                className={`col-span-2 flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-brand-primary-100 ${
                  groupIdx > 0 ? "mt-3" : ""
                }`}
              >
                {group.section}
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-brand-tertiary-100"
                />
              </h3>
            ) : null}
            {group.fields.map((field) => (
              <FieldRenderer
                key={field.key}
                field={field}
                value={values[field.key]}
                optionId={optionIds[field.key]}
                dependsOn={parentNames[field.key]}
                error={errors[field.key]}
                onChange={handleChange}
              />
            ))}
          </React.Fragment>
        ))}
      </div>

      {!isFormValid || resError ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          <MdErrorOutline
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            {!isFormValid ? <p>Lütfen zorunlu (*) alanları doldurun.</p> : null}
            {resError ? <p>{resError}</p> : null}
          </div>
        </div>
      ) : null}

      <div className="sticky bottom-0 mt-6 flex justify-end border-t border-brand-tertiary-50 bg-white py-4">
        {showHint ? (
          // Fades the fields above the footer and says more are below.
          <div className="pointer-events-none absolute inset-x-0 bottom-full flex h-12 items-end justify-center bg-gradient-to-t from-white to-transparent pb-1">
            <button
              type="button"
              onClick={scrollDown}
              aria-label="Diğer alanlar aşağıda"
              title="Diğer alanlar aşağıda"
              className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border border-brand-tertiary-100 bg-white text-brand-primary-200 shadow-md transition hover:bg-brand-tertiary-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 motion-safe:animate-bounce"
            >
              <MdKeyboardArrowDown className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        ) : null}
        <Button
          text={submitBtnProps?.text || "Kaydet"}
          type={submitBtnProps?.type || "button"}
          className="!w-full !rounded-lg !bg-brand-secondary-300 !px-6 font-semibold shadow-sm transition hover:!bg-brand-secondary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2 sm:!w-auto sm:min-w-40"
          isSubmiting={isSubmitting}
          disabled={isSubmitting || !isFormTouched}
        />
      </div>
    </form>
  );
}
