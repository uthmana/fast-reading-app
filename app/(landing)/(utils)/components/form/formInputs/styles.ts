/** Shared look for the landing form inputs (labels and controls). */
export const labelClass =
  "mb-1.5 flex items-center gap-1 text-sm font-medium text-brand-primary-200";

const controlBase =
  "w-full rounded-lg border bg-white px-3 text-sm text-gray-800 shadow-sm transition placeholder:text-gray-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-brand-tertiary-10 disabled:text-gray-500";

const controlValid =
  "border-brand-tertiary-100 focus:border-brand-primary-50 focus:ring-brand-tertiary-50";

const controlInvalid = "border-red-400 focus:border-red-400 focus:ring-red-100";

export const controlClass = (invalid = false) =>
  `${controlBase} ${invalid ? controlInvalid : controlValid}`;

export const helpTextClass = "mt-1 text-xs text-gray-500";

export const errorTextClass = "mt-1 text-xs text-red-600";
