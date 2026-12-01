"use client";

import Link from "next/link";
import { IoMdLock } from "react-icons/io";
import { MdCheck, MdChevronRight, MdTimer } from "react-icons/md";

export type LessonExerciseState = "available" | "done" | "locked";

interface Props {
  index: number;
  title: string;
  minutes: number;
  href: string;
  state: LessonExerciseState;
  onBlockedClick: () => void;
}

const cardBase =
  "group flex w-full min-w-0 items-center gap-3 rounded-xl border bg-white px-2 py-2 text-left shadow-sm transition sm:gap-4 sm:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2";

export default function LessonExerciseItem({
  index,
  title,
  minutes,
  href,
  state,
  onBlockedClick,
}: Props) {
  const tile =
    state === "done" ? (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
        <MdCheck className="h-6 w-6" aria-hidden="true" />
      </span>
    ) : state === "locked" ? (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
        <IoMdLock className="h-5 w-5" aria-hidden="true" />
      </span>
    ) : (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-tertiary-50 font-oswald text-lg font-semibold text-brand-primary-100 transition group-hover:bg-brand-primary-100 group-hover:text-white">
        {index}
      </span>
    );

  const body = (
    <>
      {tile}
      <span className="min-w-0 flex-1">
        <span
          className={`line-clamp-2 break-words text-sm font-semibold leading-snug sm:line-clamp-1 sm:text-base ${
            state === "available" ? "text-brand-primary-200" : "text-gray-600"
          }`}
        >
          <span className="sr-only">{index}. </span>
          {title}
        </span>
        <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-gray-500">
          <MdTimer className="h-4 w-4" aria-hidden="true" />
          En az {minutes} dk
        </span>
      </span>
      {state === "available" ? (
        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-brand-secondary-50 p-1.5 text-xs font-semibold text-brand-secondary-200 transition group-hover:bg-brand-secondary-300 group-hover:text-white sm:py-1 sm:pl-3 sm:pr-1.5">
          <span className="sr-only sm:not-sr-only">Başla</span>
          <MdChevronRight className="h-4 w-4" aria-hidden="true" />
        </span>
      ) : state === "done" ? (
        <span className="sr-only shrink-0 rounded-full bg-emerald-50 sm:not-sr-only sm:inline-block sm:px-3 sm:py-1 text-xs font-semibold text-emerald-700">
          Tamamlandı
        </span>
      ) : (
        <span className="sr-only shrink-0 rounded-full bg-gray-100 sm:not-sr-only sm:inline-block sm:px-3 sm:py-1 text-xs font-semibold text-gray-500">
          Kilitli
        </span>
      )}
    </>
  );

  if (state === "available") {
    return (
      <Link
        href={href}
        className={`${cardBase} border-brand-tertiary-100 hover:-translate-y-0.5 hover:border-brand-primary-50 hover:shadow-md`}
      >
        {body}
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-disabled="true"
      onClick={onBlockedClick}
      className={`${cardBase} cursor-default border-gray-200 ${
        state === "done" ? "opacity-75" : "bg-gray-50"
      }`}
    >
      {body}
    </button>
  );
}
