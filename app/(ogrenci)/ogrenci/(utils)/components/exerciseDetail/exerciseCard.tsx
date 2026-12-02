import Link from "next/link";
import { MdChevronRight } from "react-icons/md";

interface Props {
  index: number;
  title: string;
  href: string;
}

export default function ExerciseCard({ index, title, href }: Props) {
  return (
    <Link
      href={href}
      title={title}
      className="group flex h-full w-full min-w-0 items-center gap-3 rounded-xl border border-brand-tertiary-100 bg-white px-3 py-3 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-primary-50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2 sm:gap-4 sm:px-4"
    >
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-tertiary-50 font-oswald text-lg font-semibold text-brand-primary-100 transition group-hover:bg-brand-primary-100 group-hover:text-white"
      >
        {index}
      </span>
      <span className="line-clamp-2 min-w-0 flex-1 break-words sm:line-clamp-1 text-sm font-semibold leading-snug text-brand-primary-200 sm:text-base">
        {title}
      </span>
      <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-brand-secondary-50 p-1.5 text-xs font-semibold text-brand-secondary-200 transition group-hover:bg-brand-secondary-300 group-hover:text-white sm:py-1 sm:pl-3 sm:pr-1.5">
        <span className="sr-only sm:not-sr-only">Başla</span>
        <MdChevronRight className="h-4 w-4" aria-hidden="true" />
      </span>
    </Link>
  );
}
