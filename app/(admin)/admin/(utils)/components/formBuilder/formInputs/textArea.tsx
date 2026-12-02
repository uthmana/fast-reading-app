import React, { memo } from "react";
import type { FieldChange, TextAreaField } from "../types";
import FieldShell, { describedBy, hasValue } from "./fieldShell";
import { controlClass } from "./styles";

type TextAreaProps = {
  field: TextAreaField;
  value: any;
  error?: string;
  onChange: (change: FieldChange) => void;
};

function TextArea({ field, value, error, onChange }: TextAreaProps) {
  const {
    key,
    name,
    placeholder,
    required,
    disabled,
    rows = 4,
    maxlength,
  } = field;
  const invalid = Boolean(error);
  const length = value?.toString().length ?? 0;

  return (
    <FieldShell
      inputKey={key}
      label={name}
      required={required}
      filled={hasValue(value)}
      error={error}
      hint={maxlength ? `${length}/${maxlength}` : undefined}
      hintAlign="right"
    >
      <textarea
        disabled={disabled}
        required={required}
        className={`${controlClass(invalid)} py-2`}
        id={key}
        name={name}
        rows={rows}
        maxLength={maxlength}
        placeholder={placeholder}
        value={value ?? ""}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy(key, invalid, Boolean(maxlength))}
        onChange={(e) =>
          onChange({ targetValue: e.target.value, inputKey: key })
        }
      />
    </FieldShell>
  );
}

export default memo(TextArea);
