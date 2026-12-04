import React from "react";
import { IoMdClock } from "react-icons/io";
import { MdSpeed, MdTitle } from "react-icons/md";
import { useReadingStatus, type ReadingStatusStore } from "./readingStatusStore";

export default function ControlReader({
  store,
  variant = "light",
}: {
  store?: ReadingStatusStore;
  variant?: "light" | "dark";
}) {
  const readingStatus = useReadingStatus(store);
  const isDark = variant === "dark";
  const stats = [
    {
      icon: IoMdClock,
      label: "Okuma Süresi",
      value: readingStatus?.counter ?? 0,
      unit: "sn",
    },
    {
      icon: MdTitle,
      label: "Kelime Sayısı",
      value: readingStatus?.totalWords ?? 0,
      unit: "adet",
    },
    {
      icon: MdSpeed,
      label: "Okuma Hızı",
      value: readingStatus?.wpm ?? 0,
      unit: "kelime/dk",
    },
  ];

  return (
    <dl
      className={
        isDark ? "flex items-center gap-2" : "grid grid-cols-3 gap-2 sm:gap-3"
      }
    >
      {stats.map(({ icon: StatIcon, label, value, unit }) => (
        <div
          key={label}
          className={`flex min-w-0 items-center rounded-lg ${
            isDark
              ? "flex-1 gap-2 bg-white/10 px-2 py-1 text-white sm:flex-none sm:px-2.5"
              : "gap-2 bg-brand-tertiary-10 px-2 py-2 text-brand-primary-200 ring-1 ring-brand-tertiary-100 sm:gap-3 sm:px-3"
          }`}
        >
          <StatIcon
            aria-hidden="true"
            className={`shrink-0 rounded-lg ${
              isDark
                ? "hidden h-5 w-5 sm:block"
                : "hidden h-8 w-8 bg-brand-tertiary-50 p-1.5 text-brand-primary-100 sm:block"
            }`}
          />
          <div className="min-w-0">
            <dt
              className={`truncate ${isDark ? "text-[10px] text-white/70" : "text-xs text-gray-500"}`}
            >
              {label}
            </dt>
            <dd
              className={`whitespace-nowrap font-oswald font-semibold leading-tight tabular-nums ${isDark ? "text-sm" : "text-lg"}`}
            >
              {value}{" "}
              <span className="font-roboto text-xs font-normal">{unit}</span>
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
