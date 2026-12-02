import React, { memo } from "react";

function ResultInput({
  resultDisplay,
  variant = "light",
}: {
  resultDisplay: { right: number; wrong: number; net: number } | null;
  variant?: "light" | "dark";
}) {
  const isDark = variant === "dark";
  const tiles = [
    {
      label: "Doğru",
      value: resultDisplay?.right || 0,
      tone: isDark
        ? "bg-emerald-400/20 text-emerald-100 ring-white/10"
        : "bg-emerald-50 text-emerald-700 ring-emerald-200",
    },
    {
      label: "Yanlış",
      value: resultDisplay?.wrong || 0,
      tone: isDark
        ? "bg-red-400/20 text-red-100 ring-white/10"
        : "bg-red-50 text-red-700 ring-red-200",
    },
    {
      label: "Net",
      value: resultDisplay?.net || 0,
      tone: isDark
        ? "bg-white/15 text-white ring-white/10"
        : "bg-brand-tertiary-50 text-brand-primary-100 ring-brand-tertiary-100",
    },
  ];

  return (
    <dl aria-live="polite" className="grid w-full grid-cols-3 gap-2">
      {tiles.map(({ label, value, tone }) => (
        <div
          key={label}
          className={`flex flex-col items-center justify-center rounded-lg ring-1 ${isDark ? "px-1.5 py-0.5" : "px-2 py-2"} ${tone}`}
        >
          <dt
            className={`font-medium opacity-80 ${isDark ? "text-[10px]" : "text-xs"}`}
          >
            {label}
          </dt>
          <dd
            className={`font-oswald font-semibold tabular-nums ${isDark ? "text-base leading-tight" : "text-xl"}`}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default memo(ResultInput);
