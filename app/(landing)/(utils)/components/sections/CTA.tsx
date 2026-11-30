import Image from "next/image";
import Link from "next/link";
import ButtonIcon from "../buttonIcon";
import Reveal from "../reveal";
import ReassuranceRow from "../reassuranceRow";
import SectionBackground from "../sectionBackground";
import { contact } from "../../constants/landingContent";

export default function CTA() {
  return (
    <section className="relative isolate overflow-hidden bg-white py-24">
      <SectionBackground fade="radial" />
      <div className="landing-container px-6">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-primary-100 px-6 py-12 shadow-[0_40px_80px_-40px_rgba(11,37,69,0.7)] sm:px-12 lg:py-16">
            {/* Same grid + aurora language as the hero */}
            <SectionBackground tone="dark" fade="radial" glow="right" />
            <div
              aria-hidden="true"
              className="absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-brand-primary-50/50 blur-[100px]"
            />

            <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
              <div className="relative mx-auto w-full max-w-[380px]">
                <div className="absolute -inset-3 -z-10 rounded-[1.75rem] border border-white/15" />
                <Image
                  src="/images/speed-reading-books.jpg"
                  alt="Masada açık kitaplar"
                  // Real file is 1200×800 (3:2).
                  width={450}
                  height={300}
                  sizes="380px"
                  className="rounded-2xl shadow-2xl"
                />
              </div>

              <div className="space-y-6 text-center lg:text-left">
                <h2 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
                  Okuma Potansiyelinizi{" "}
                  <span className="text-brand-secondary-150">Açığa Çıkarın</span>
                </h2>
                <p className="text-lg text-brand-tertiary-50">
                  Başvuru formunu doldurun; ekibimiz size uygun eğitim grubunu
                  ve paketi belirlemek için sizinle iletişime geçsin.
                </p>
                <ReassuranceRow className="justify-center lg:justify-start" />
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
                  <Link
                    href="/basvur"
                    className="btn btn-primary btn-lg"
                  >
                    Hemen Başvur
                    <ButtonIcon />
                  </Link>
                  {(contact.phone || contact.email) && (
                    <p className="text-sm text-brand-tertiary-50">
                      veya{" "}
                      {contact.phone && (
                        <a href={contact.phoneHref} className="font-semibold text-white hover:underline">
                          {contact.phone}
                        </a>
                      )}
                      {contact.phone && contact.email && " · "}
                      {contact.email && (
                        <a href={`mailto:${contact.email}`} className="font-semibold text-white hover:underline">
                          {contact.email}
                        </a>
                      )}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
