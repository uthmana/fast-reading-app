import React, { memo } from "react";
import type { FieldChange, TextAreaField } from "../types";
import FieldShell, { describedBy, hasValue } from "./fieldShell";
import { controlClass } from "./styles";

type TextAreaProps = {
  field: TextAreaField;
  value: string;
  error?: string;
  onChange: (change: FieldChange) => void;
};

function TextArea({ field, value, error, onChange }: TextAreaProps) {
  const { key, label, placeholder, required, rows = 4, maxlength } = field;
  const invalid = Boolean(error);

  return (
    <FieldShell
      inputKey={key}
      label={label}
      required={required}
      filled={hasValue(value)}
      error={error}
      hint={maxlength ? `${value.length}/${maxlength}` : undefined}
      hintAlign="right"
    >
      <textarea
        required={required}
        className={`${controlClass(invalid)} py-2`}
        id={key}
        name={key}
        rows={rows}
        maxLength={maxlength}
        placeholder={placeholder}
        value={value}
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
