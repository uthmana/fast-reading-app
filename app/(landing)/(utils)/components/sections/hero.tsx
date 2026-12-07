import Link from "next/link";
import ButtonIcon from "../buttonIcon";
import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import HeroVisual from "../heroVisual";
import PremiumBackground from "../premiumBackground";
import TrustedBy from "../trustedBy";
import Product from "../product";
import ReassuranceRow from "../reassuranceRow";

export default function Hero() {
  return (
    <section className="hero-full-height relative isolate flex items-center flex-col overflow-hidden bg-brand-primary-100">
      <div className="flex items-center">
        <PremiumBackground />

        <div className="relative z-10 mx-auto w-full landing-container grid items-center gap-10 px-6 py-14 sm:gap-12 sm:py-20 lg:grid-cols-2 lg:py-24">
          {/* Text */}
          <div className="mx-auto w-full max-w-xl md:ml-auto">
            <h1 className="text-center text-4xl font-extrabold leading-tight text-white sm:text-5xl md:text-left lg:text-6xl">
              {companyInfo?.name} ile
              <span className="block text-brand-secondary-150">
                Daha Hızlı Oku, Daha İyi Anla
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl pb-6 text-center text-base leading-7 text-brand-tertiary-50 sm:text-lg md:mx-0 md:text-left">
              Seviyenize göre hazırlanan günlük kısa egzersizlerle okuma
              hızınızı ve anlama becerinizi birlikte geliştirin. Gelişiminizi
              her testte kendi sonuçlarınızla takip edin.
            </p>

            <div className="mx-auto flex w-full max-w-sm flex-col gap-3 sm:max-w-fit sm:flex-row sm:gap-4 md:mx-0">
              <Link href="/basvur" className="btn btn-primary">
                Hemen Başvur
                <ButtonIcon />
              </Link>
              <Link href="/#nasil-calisir" className="btn btn-ghost">
                Nasıl Çalışır
                <ButtonIcon direction="down" />
              </Link>
            </div>

            <ReassuranceRow className="mt-6 justify-center md:justify-start" />
          </div>

          {/* Live exercise preview */}
          <HeroVisual />
        </div>
      </div>

      <Product />
      <TrustedBy />
    </section>
  );
}
