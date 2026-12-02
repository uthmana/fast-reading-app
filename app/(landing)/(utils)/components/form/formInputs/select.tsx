import React, { memo } from "react";
import { MdKeyboardArrowDown } from "react-icons/md";
import type { FieldChange, SelectField } from "../types";
import FieldShell, { describedBy, hasValue } from "./fieldShell";
import { controlClass } from "./styles";

type SelectProps = {
  field: SelectField;
  value: string;
  error?: string;
  onChange: (change: FieldChange) => void;
};

function Select({ field, value, error, onChange }: SelectProps) {
  const { key, label, placeholder = "Seçiniz", required, options } = field;
  const invalid = Boolean(error);

  return (
    <FieldShell
      inputKey={key}
      label={label}
      required={required}
      filled={hasValue(value)}
      error={error}
    >
      <div className="relative">
        <select
          required={required}
          className={`${controlClass(invalid)} h-11 appearance-none pr-9 ${
            value ? "" : "text-gray-400"
          } [&>option]:text-gray-800`}
          id={key}
          name={key}
          value={value}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy(key, invalid)}
          onChange={(e) =>
            onChange({ targetValue: e.target.value, inputKey: key })
          }
        >
          <option value="">{placeholder}</option>
          {options.map((item) => (
            <option value={item.value} key={item.value}>
              {item.name}
            </option>
          ))}
        </select>
        <MdKeyboardArrowDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-primary-100"
        />
      </div>
    </FieldShell>
  );
}

export default memo(Select);
