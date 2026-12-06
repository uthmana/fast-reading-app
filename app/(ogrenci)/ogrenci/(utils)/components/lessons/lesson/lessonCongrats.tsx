import React from "react";
import Link from "next/link";
import { MdChevronRight, MdWorkspacePremium } from "react-icons/md";
import { Confetti, Trophy } from "./trophyCelebration";

/** Shown on Dersler in place of the lesson list once the course is finished. */
export default function LessonCongrats({
  certificateHref,
}: {
  certificateHref?: string | null;
}) {
  return (
    <section
      aria-labelledby="course-complete-title"
      className="relative w-full overflow-hidden rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 p-5 text-white shadow-sm sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-primary-50/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 left-1/4 h-48 w-48 rounded-full bg-brand-secondary-300/20 blur-3xl"
      />
      <Confetti />

      <div className="relative flex flex-col items-center text-center">
        <div className="mb-4">
          <Trophy />
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider text-brand-secondary-150">
          Eğitim tamamlandı
        </p>
        <h2
          id="course-complete-title"
          className="mt-1 font-oswald text-2xl font-semibold leading-tight sm:text-3xl"
        >
          Tebrikler!
        </h2>
        <p className="mt-2 max-w-md text-sm text-white/80 sm:text-base">
          Tüm dersleri ve egzersizleri tamamladınız.
          {certificateHref
            ? " Sertifikanızı açıp yazdırabilirsiniz."
            : null}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {certificateHref ? (
            <Link
              href={certificateHref}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-secondary-300 px-5 py-2.5 font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-brand-secondary-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <MdWorkspacePremium className="h-5 w-5" aria-hidden="true" />
              Sertifikayı aç
            </Link>
          ) : null}
          <Link
            href="/ogrenci"
            className="inline-flex items-center gap-0.5 rounded-full bg-white/10 py-1.5 pl-4 pr-2 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Gelişimi gör
            <MdChevronRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
