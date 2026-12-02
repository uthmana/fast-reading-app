import React, { memo } from "react";
import type { FieldChange, InputField } from "../types";
import FieldShell, { describedBy, hasValue } from "./fieldShell";
import { controlClass } from "./styles";

type TextInputProps = {
  field: InputField;
  value: any;
  error?: string;
  onChange: (change: FieldChange) => void;
};

function TextInput({ field, value, error, onChange }: TextInputProps) {
  const {
    key,
    type,
    name,
    placeholder,
    required,
    disabled,
    maxlength,
    min,
    max,
  } = field;
  const invalid = Boolean(error);

  return (
    <FieldShell
      inputKey={key}
      label={name}
      required={required}
      filled={hasValue(value)}
      error={error}
    >
      <input
        autoComplete={`new-${type}`}
        maxLength={maxlength}
        required={required}
        id={key}
        name={key}
        className={`${controlClass(invalid)} h-10`}
        min={min}
        max={max}
        placeholder={placeholder}
        type={type}
        value={value ?? ""}
        inputMode={type === "tel" ? "numeric" : undefined}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy(key, invalid)}
        onChange={(e) => {
          let nextValue = e.target.value;

          if (type === "tel") {
            nextValue = nextValue.replace(/\D/g, "");
            if (maxlength) nextValue = nextValue.slice(0, maxlength);
          }

          onChange({ targetValue: nextValue, inputKey: key });
        }}
      />
    </FieldShell>
  );
}

export default memo(TextInput);
