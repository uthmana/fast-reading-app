import React, { memo, useId } from "react";
import type {
  CheckboxControl,
  ControlChange,
  ControlVariant,
} from "../controlBuilder/types";

type CheckboxInputProps = {
  field: CheckboxControl;
  value: string;
  disabled?: boolean;
  variant?: ControlVariant;
  onChange: (change: ControlChange) => void;
};

/** Switch-style toggle backed by a real (visually hidden) checkbox. */
function CheckboxInput({
  field,
  value,
  disabled,
  variant = "light",
  onChange,
}: CheckboxInputProps) {
  const { inputKey, name, description } = field;
  const id = `${inputKey}-${useId()}`;
  const isDark = variant === "dark";
  const checked = value === "true";
  const label = name || "Kaydırma";
  const hint = description || "Kelime yukarıdan aşağıya kaysın mı?";

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5 text-sm">
      <label
        htmlFor={id}
        className={`flex cursor-pointer items-center justify-between gap-3 font-semibold ${
          isDark ? "text-xs text-white" : "text-brand-primary-200"
        } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
      >
        <span>{label}</span>
        <span className="relative inline-flex shrink-0 items-center">
          <input
            id={id}
            type="checkbox"
            role="switch"
            aria-checked={checked}
            aria-describedby={`${id}-desc`}
            className="peer sr-only"
            checked={checked}
            disabled={disabled}
            onChange={(e) =>
              onChange({ targetValue: e.target.checked, inputKey })
            }
          />
          <span
            aria-hidden="true"
            className={`h-6 w-11 rounded-full transition peer-checked:bg-brand-secondary-300 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-primary-50 peer-focus-visible:ring-offset-2 ${
              isDark ? "bg-white/25" : "bg-gray-300"
            }`}
          />
          <span
            aria-hidden="true"
            className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5"
          />
        </span>
      </label>
      <p
        id={`${id}-desc`}
        className={isDark ? "sr-only" : "text-xs leading-snug text-gray-500"}
      >
        {hint}
      </p>
    </div>
  );
}

export default memo(CheckboxInput);
