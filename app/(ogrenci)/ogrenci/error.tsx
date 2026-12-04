"use client";

import { useEffect } from "react";
import { MdErrorOutline, MdRefresh } from "react-icons/md";
import { PillLink } from "@/app/(ogrenci)/ogrenci/(utils)/components/testResults/resultParts";

/** A student page failed to load: offer to try again or go home. */
export default function PageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex w-full min-w-0 justify-center p-3 lg:p-5">
      <section
        role="alert"
        aria-labelledby="page-error-title"
        className="w-full max-w-xl rounded-xl border border-brand-tertiary-100 bg-white p-6 text-center shadow-sm"
      >
        <span
          aria-hidden="true"
          className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-tertiary-50 text-brand-primary-100"
        >
          <MdErrorOutline className="h-6 w-6" />
        </span>
        <h2
          id="page-error-title"
          className="font-oswald text-xl font-normal text-brand-primary-200"
        >
          Bir sorun oluştu
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-gray-600">
          Sayfa yüklenemedi. Lütfen tekrar deneyin; sorun sürerse daha sonra
          tekrar giriş yapın.
        </p>
        <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-secondary-300 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-secondary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2"
          >
            <MdRefresh className="h-5 w-5" aria-hidden="true" />
            Tekrar dene
          </button>
          <PillLink href="/ogrenci" text="Ana sayfa" />
        </div>
      </section>
    </div>
  );
}
