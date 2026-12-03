"use client";

import React, { memo } from "react";
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";

type AnswerButtonsProps = {
  /** 1 = Doğru, 0 = Yanlış, null = not answered this round. */
  selected: number | null;
  onAnswer: (answer: number) => void;
};

const base =
  "inline-flex min-w-0 flex-1 basis-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-semibold text-white shadow-md transition hover:shadow-lg active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:max-w-[220px] sm:justify-between sm:px-5 sm:text-lg";

// Key hint chip; hidden on phones, where there is no keyboard (the label is
// centred there; from sm up it sits opposite the hint).
function KeyHint({ children }: { children: React.ReactNode }) {
  return (
    <kbd
      aria-hidden="true"
      className="hidden h-6 min-w-6 items-center justify-center rounded-md bg-white/20 px-1.5 font-sans text-xs font-semibold sm:inline-flex"
    >
      {children}
    </kbd>
  );
}

/**
 * Doğru / Yanlış answer pair shared by the brain exercises. The arrow keys
 * (← Doğru, → Yanlış) are handled by each exercise; this only shows them.
 */
function AnswerButtons({ selected, onAnswer }: AnswerButtonsProps) {
  return (
    <div className="mx-auto flex w-full max-w-md justify-center gap-3 px-3 sm:max-w-none sm:gap-6">
      <button
        type="button"
        onClick={() => onAnswer(1)}
        aria-pressed={selected === 1}
        aria-keyshortcuts="ArrowLeft"
        className={`${base} bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500 ${
          selected === 1 ? "ring-4 ring-emerald-300" : ""
        }`}
      >
        <span className="flex items-center gap-1">
          <MdKeyboardArrowLeft className="h-6 w-6 shrink-0" aria-hidden="true" />
          Doğru
        </span>
        <KeyHint>←</KeyHint>
      </button>

      <button
        type="button"
        onClick={() => onAnswer(0)}
        aria-pressed={selected === 0}
        aria-keyshortcuts="ArrowRight"
        className={`${base} bg-red-600 hover:bg-red-700 focus-visible:ring-red-500 ${
          selected === 0 ? "ring-4 ring-red-300" : ""
        }`}
      >
        <KeyHint>→</KeyHint>
        <span className="flex items-center gap-1">
          Yanlış
          <MdKeyboardArrowRight className="h-6 w-6 shrink-0" aria-hidden="true" />
        </span>
      </button>
    </div>
  );
}

export default memo(AnswerButtons);
