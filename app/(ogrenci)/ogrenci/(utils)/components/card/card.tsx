import Link from "next/link";
import { ReactNode } from "react";
import { MdInsights } from "react-icons/md";

/** White content card used on the student pages. */
export function Card({
  title,
  action,
  chart = false,
  children,
}: {
  title: string;
  /** Optional content on the right of the header (e.g. a legend). */
  action?: ReactNode;
  chart?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex flex-col rounded-xl border border-brand-tertiary-100 bg-white p-5 shadow-sm ${
        chart ? "h-[400px]" : ""
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="font-oswald text-lg font-normal text-brand-primary-200">
          {title}
        </h2>
        {action}
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}

/** Empty state for a chart or list with no test results yet. */
export function EmptyChart({
  text = "Henüz test sonucunuz yok.",
  href = "/ogrenci/okuma-anlama-testleri",
  linkText = "Teste başla →",
}: {
  text?: string;
  /** Where the link goes; `null` hides the link (e.g. in the admin panel). */
  href?: string | null;
  linkText?: string;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-brand-tertiary-100 bg-brand-tertiary-10 p-6 text-center">
      <MdInsights
        className="h-10 w-10 text-brand-primary-50"
        aria-hidden="true"
      />
      <p className="text-sm text-gray-600">{text}</p>
      {href ? (
        <Link
          href={href}
          className="text-sm font-semibold text-brand-primary-100 hover:underline"
        >
          {linkText}
        </Link>
      ) : null}
    </div>
  );
}
