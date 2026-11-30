import type { ReactNode } from "react";
import Reveal from "./reveal";

type Props = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: "light" | "dark";
  align?: "center" | "left";
  className?: string;
};

/** Shared section header: eyebrow pill, title and supporting line. */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "light",
  align = "center",
  className = "",
}: Props) {
  const dark = tone === "dark";
  const alignment = align === "center" ? "mx-auto text-center items-center" : "items-start text-left";

  return (
    <Reveal className={`flex max-w-2xl flex-col ${alignment} ${className}`}>
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ring-1 ${
            dark
              ? "bg-white/5 text-brand-secondary-150 ring-white/15"
              : "bg-white text-brand-primary-100 ring-brand-primary-100/15 shadow-sm"
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-brand-secondary-300" />
          {eyebrow}
        </span>
      )}
      <h2
        className={`mt-4 text-3xl font-bold tracking-tight md:text-4xl ${
          dark ? "text-white" : "text-brand-primary-200"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-4 text-lg leading-relaxed ${
            dark ? "text-brand-tertiary-50" : "text-gray-600"
          }`}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}
