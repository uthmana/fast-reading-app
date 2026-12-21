"use client";

import { useEffect, useRef, useState } from "react";

type Props = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "min" | "max" | "step" | "type"
> & {
  /** "" shows an empty field (e.g. an invalid stored value). */
  value: number | "";
  min: number;
  max: number;
  /** Values snap to multiples of this (from `min`). Default 1. */
  step?: number;
  onCommit: (value: number) => void;
};

const decimals = (step: number) => (String(step).split(".")[1] ?? "").length;

/**
 * Number input that lets the admin type freely: while typing, only a
 * complete value within range and on the step is passed on, and nothing is
 * clamped under the cursor. On blur or Enter the text snaps to the range and
 * step (an empty field goes back to the current value), so the browser never
 * blocks the form over a value between steps.
 * Snapping on blur also happens before a click on Kaydet, as blur fires
 * first.
 */
export default function NumberField({
  value,
  min,
  max,
  step = 1,
  onCommit,
  onBlur,
  onKeyDown,
  ...rest
}: Props) {
  const [text, setText] = useState(String(value));
  const focused = useRef(false);

  // Follow outside changes, but never rewrite what is being typed.
  useEffect(() => {
    if (!focused.current) setText(String(value));
  }, [value]);

  const snap = (num: number) => {
    const stepped = min + Math.round((num - min) / step) * step;
    const clamped = Math.min(max, Math.max(min, stepped));
    return Number(clamped.toFixed(decimals(step)));
  };

  /** Snaps the text and passes it on; true when that changed the value. */
  const finish = () => {
    const num = Number(text);
    if (text.trim() === "" || !Number.isFinite(num)) {
      setText(String(value));
      return false;
    }
    const next = snap(num);
    setText(String(next));
    if (next === value) return false;
    onCommit(next);
    return true;
  };

  return (
    <input
      {...rest}
      type="number"
      inputMode="decimal"
      min={min}
      max={max}
      step={step}
      value={text}
      onFocus={() => {
        focused.current = true;
      }}
      onChange={(e) => {
        const raw = e.target.value;
        setText(raw);
        const num = Number(raw);
        if (raw.trim() !== "" && Number.isFinite(num) && num === snap(num)) {
          if (num !== value) onCommit(num);
        }
      }}
      onBlur={(e) => {
        focused.current = false;
        finish();
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        // Enter submits the form with the state of this render. When snapping
        // changes the value, hold the submit: the next Enter saves what's shown.
        if (e.key === "Enter" && finish()) e.preventDefault();
        onKeyDown?.(e);
      }}
    />
  );
}
