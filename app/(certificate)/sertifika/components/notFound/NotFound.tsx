import Link from "next/link";
import { MdHome, MdWorkspacePremium } from "react-icons/md";
import { PillLink } from "@/app/(student)/ogrenci/(utils)/components/testResults/resultParts";

/** Shown when the serial is malformed, unknown or not yet earned. */
export default function NotFound() {
  return (
    <main className="flex min-h-screen w-full items-center p-3 lg:p-5">
      <div className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 px-5 py-10 text-center text-white shadow-sm sm:px-8 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-primary-50/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/4 h-48 w-48 rounded-full bg-brand-secondary-300/20 blur-3xl"
        />

        <div className="relative flex flex-col items-center gap-3">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20">
            <MdWorkspacePremium
              className="h-10 w-10 text-brand-secondary-150"
              aria-hidden="true"
            />
          </span>
          <h1 className="mt-2 font-oswald text-2xl font-normal sm:text-3xl">
            Sertifika Bulunamadı
          </h1>
          <p className="max-w-md text-sm text-white/70 sm:text-base">
            Girmiş olduğunuz sertifika numarası geçersiz veya sistemimizde
            kayıtlı değil. Lütfen sertifika numarasını kontrol ederek tekrar
            deneyiniz.
          </p>

          <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-secondary-300 px-5 py-3 font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-brand-secondary-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <MdHome className="h-6 w-6" aria-hidden="true" />
              Ana Sayfaya Dön
            </Link>
            <PillLink href="/ogrenci-giris" text="Öğrenci girişi" />
          </div>
        </div>
      </div>
    </main>
  );
}
