// Shared classes for the data transfers page (same look as the tableBuilder
// toolbar buttons and the admin Popup header).

export const button =
  "inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

export const outlineButton = `${button} border border-brand-tertiary-100 bg-white text-brand-primary-200 hover:bg-brand-tertiary-10 disabled:hover:bg-white`;

export const primaryButton = `${button} bg-brand-secondary-300 text-white shadow-sm hover:bg-brand-secondary-200 disabled:hover:bg-brand-secondary-300`;

export const card =
  "min-w-0 overflow-hidden rounded-xl border border-brand-tertiary-100 bg-white shadow-sm";

export const cardHeader =
  "flex items-center gap-3 border-b border-brand-tertiary-100 bg-brand-tertiary-10 px-4 py-3 sm:px-6";

export const iconTile =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-tertiary-50 text-brand-primary-150";

export const tableHead =
  "bg-brand-tertiary-10 text-xs uppercase tracking-wide text-gray-500";

export const chip =
  "inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold";
