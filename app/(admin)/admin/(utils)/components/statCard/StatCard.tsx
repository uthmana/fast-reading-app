import React, { ReactElement } from "react";

/** Dashboard stat tile; same look as the student portal's `Widget`. */
export default function StatCard({
  icon,
  value,
  label,
  hint,
}: {
  icon: ReactElement;
  value: string | number;
  label: string;
  hint?: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-4 rounded-xl border border-brand-tertiary-100 bg-white px-4 py-4 shadow-sm lg:px-5">
      <span
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-tertiary-50 text-brand-primary-100"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-gray-500">
          {label}
        </p>
        <p className="mt-0.5 truncate font-oswald text-2xl leading-tight text-brand-primary-200">
          {value}
        </p>
        {hint ? (
          <p className="mt-0.5 truncate text-xs text-gray-500">{hint}</p>
        ) : null}
      </div>
    </div>
  );
}
