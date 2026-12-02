import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MdWorkspacePremium } from "react-icons/md";

export default function LessonCongrats({
  certificateHref,
}: {
  certificateHref?: string | null;
}) {
  return (
    <div className="flex w-full flex-col items-center rounded-xl border border-brand-tertiary-100 bg-white px-5 py-10 text-center shadow-sm">
      <Image
        src="/images/congrats.gif"
        alt="Kupa"
        width={500}
        height={300}
        className="mb-6 h-auto w-full max-w-md rounded-xl shadow-md"
      />
      <h1 className="font-oswald text-3xl font-semibold text-brand-primary-200 lg:text-4xl">
        Tebrikler
      </h1>
      <p className="mt-1 text-lg text-gray-600 lg:text-xl">
        Eğitimi tamamladınız!
      </p>

      {certificateHref && (
        <Link
          href={certificateHref}
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-brand-secondary-300 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-secondary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary-150 focus-visible:ring-offset-2"
        >
          <MdWorkspacePremium className="h-5 w-5" aria-hidden="true" />
          Sertifikayı Aç (PDF&apos;si Yazdır)
        </Link>
      )}
    </div>
  );
}
