import React, { ReactElement } from "react";

export default function Widget({
  icon,
  title,
  description,
  className = "",
}: {
  icon?: ReactElement;
  title?: string | null;
  description?: string;
  className?: string;
}) {
  return (
    <div
      className={`group flex min-h-[82px] items-center gap-4 rounded-xl border border-brand-tertiary-100 bg-white px-4 py-4 shadow-sm lg:px-5 ${className}`}
    >
      {icon ? (
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-tertiary-50 text-brand-primary-100">
          {icon}
        </span>
      ) : null}
      <div className="min-w-0">
        {description ? (
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            {description}
          </p>
        ) : null}
        <h3 className="mt-0.5 truncate text-lg font-semibold text-brand-primary-200">
          {title || "—"}
        </h3>
      </div>
    </div>
  );
}
