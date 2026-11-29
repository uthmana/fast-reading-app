import React, { ReactElement } from "react";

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
    <div className="flex items-center gap-4 rounded border bg-white px-4 py-5 shadow">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-semibold leading-tight">{value}</p>
        <p className="truncate text-sm text-gray-600">{label}</p>
        {hint ? <p className="text-xs text-green-600">{hint}</p> : null}
      </div>
    </div>
  );
}
