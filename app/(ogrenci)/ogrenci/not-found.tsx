import Link from "next/link";
import { MdHome } from "react-icons/md";
import { PillLink } from "@/app/(ogrenci)/ogrenci/(utils)/components/testResults/resultParts";

/**
 * 404 for the student portal. Also rendered inline by the lesson and
 * exercise clients, so it sizes to its content rather than the viewport.
 */
export default function NotFound({
  redirectPath = "/ogrenci",
}: {
  redirectPath?: string;
}) {
  return (
    <section className="w-full p-3 lg:p-5">
      <div className="relative mx-auto max-w-3xl overflow-hidden rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 px-5 py-10 text-center text-white shadow-sm sm:px-8 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-primary-50/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/4 h-48 w-48 rounded-full bg-brand-secondary-300/20 blur-3xl"
        />

        <div className="relative flex flex-col items-center gap-3">
          <p
            aria-hidden="true"
            className="font-oswald text-7xl font-semibold leading-none text-white/90 sm:text-8xl"
          >
            404
          </p>
          <h2 className="font-oswald text-2xl font-normal sm:text-3xl">
            Sayfa Bulunamadı
          </h2>
          <p className="max-w-md text-sm text-white/70 sm:text-base">
            Aradığınız sayfa mevcut değil veya taşınmış olabilir.
          </p>

          <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              href={redirectPath}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-secondary-300 px-5 py-3 font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-brand-secondary-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <MdHome className="h-6 w-6" aria-hidden="true" />
              Ana Sayfaya Dön
            </Link>
            <PillLink href="/ogrenci/dersler" text="Derslere git" />
          </div>
        </div>
      </div>
    </section>
  );
}
