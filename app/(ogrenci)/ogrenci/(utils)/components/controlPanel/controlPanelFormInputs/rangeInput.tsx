import React, { memo, useId } from "react";
import type {
  ControlChange,
  ControlVariant,
  RangeControl,
} from "../controlBuilder/types";

type RangeInputProps = {
  field: RangeControl;
  value: string;
  disabled?: boolean;
  variant?: ControlVariant;
  onChange: (change: ControlChange) => void;
};

/** A labelled slider with its current value (or icon/colour) in a pill. */
function RangeInput({
  field,
  value,
  disabled,
  variant = "light",
  onChange,
}: RangeInputProps) {
  const {
    inputKey,
    name,
    description,
    min,
    max,
    step,
    valueMap,
    showRangeIcon = false,
    showRangeColor = false,
    colorList,
  } = field;

  // The page and the fullscreen view both render the panel; keep ids unique.
  const id = `${inputKey}-${useId()}`;
  const descriptionId = `${id}-desc`;
  const isDark = variant === "dark";
  const displayValue = valueMap && value ? valueMap[value] : value;

  return (
    <div
      className={`flex w-full min-w-0 flex-col text-sm ${isDark ? "gap-1" : "gap-1.5"}`}
      title={isDark ? description : undefined}
    >
      <div className="flex items-center justify-between gap-2">
        <label
          className={`truncate font-semibold ${
            isDark ? "text-xs text-white" : "text-brand-primary-200"
          }`}
          htmlFor={id}
        >
          {name}
        </label>

        <span
          className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full font-oswald font-semibold tabular-nums ${
            isDark
              ? "h-6 min-w-[2rem] bg-white/15 px-2 text-xs text-white"
              : "h-8 min-w-[2.5rem] bg-brand-tertiary-50 px-2.5 text-sm text-brand-primary-100"
          }`}
        >
          {showRangeIcon ? (
            <img
              className={`object-contain ${isDark ? "h-5 w-5" : "h-6 w-6"}`}
              src={`/images/objects/icon${value}.png`}
              alt=""
            />
          ) : null}
          {showRangeColor ? (
            <span
              aria-hidden="true"
              className={`rounded-full ring-2 ring-white ${isDark ? "h-4 w-4" : "h-5 w-5"}`}
              style={{ backgroundColor: colorList?.[value || "1"] }}
            />
          ) : null}
          {showRangeIcon || showRangeColor ? null : displayValue}
        </span>
      </div>

      <input
        type="range"
        id={id}
        name={inputKey}
        aria-describedby={description ? descriptionId : undefined}
        aria-valuetext={`${displayValue ?? ""}`}
        className="h-2 w-full cursor-pointer appearance-auto accent-brand-secondary-300 disabled:cursor-not-allowed disabled:opacity-50"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) =>
          onChange({ targetValue: e.target.value, inputKey })
        }
      />

      {!isDark ? (
        <div
          aria-hidden="true"
          className="flex justify-between text-[11px] tabular-nums text-gray-400"
        >
          <span>{min}</span>
          <span>{max}</span>
        </div>
      ) : null}

      {description ? (
        <p
          id={descriptionId}
          className={isDark ? "sr-only" : "text-xs leading-snug text-gray-500"}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

export default memo(RangeInput);
