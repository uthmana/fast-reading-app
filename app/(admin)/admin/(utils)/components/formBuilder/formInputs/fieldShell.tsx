import React from "react";
import { errorTextClass, helpTextClass, labelClass } from "./styles";

type FieldShellProps = {
  inputKey: string;
  label: string;
  required?: boolean;
  /** Whether the field has a value; the required marker is red only while empty. */
  filled?: boolean;
  /** Error message under the control. */
  error?: string;
  /** Help text under the control, e.g. a character counter. */
  hint?: React.ReactNode;
  hintAlign?: "left" | "right";
  children: React.ReactNode;
};

export const errorId = (inputKey: string) => `${inputKey}-error`;
export const hintId = (inputKey: string) => `${inputKey}-hint`;

/** Label, required marker, error and help text around one control. */
export default function FieldShell({
  inputKey,
  label,
  required,
  filled,
  error,
  hint,
  hintAlign = "left",
  children,
}: FieldShellProps) {
  return (
    <div className="min-w-0 text-sm">
      <label className={labelClass} htmlFor={inputKey}>
        {label}
        {required ? (
          <span
            className={filled ? "text-gray-400" : "text-red-500"}
            aria-hidden="true"
          >
            *
          </span>
        ) : null}
      </label>
      {children}
      {error || hint ? (
        <div className="flex items-start justify-between gap-3">
          {error ? (
            <p id={errorId(inputKey)} className={errorTextClass}>
              {error}
            </p>
          ) : null}
          {hint ? (
            <p
              id={hintId(inputKey)}
              className={`${helpTextClass} ${
                hintAlign === "right" ? "ml-auto tabular-nums" : ""
              }`}
            >
              {hint}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** True for a non-empty string/number or a non-empty array. */
export const hasValue = (value: unknown) =>
  Array.isArray(value)
    ? value.length > 0
    : value !== undefined && value !== null && value.toString().trim() !== "";

/** `aria-describedby` for a control wrapped in FieldShell. */
export const describedBy = (
  inputKey: string,
  invalid?: boolean,
  hasHint?: boolean,
) =>
  [invalid ? errorId(inputKey) : null, hasHint ? hintId(inputKey) : null]
    .filter(Boolean)
    .join(" ") || undefined;
