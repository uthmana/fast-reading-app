import Image from "next/image";
import Link from "next/link";
import ButtonIcon from "../buttonIcon";
import Reveal from "../reveal";
import ReassuranceRow from "../reassuranceRow";
import SectionBackground from "../sectionBackground";
import { contact } from "../../constants/landingContent";

export default function CTA() {
  return (
    <section className="relative isolate overflow-hidden bg-brand-primary-150 py-24 text-white">
      {/* Same full-width dark grid as the "Kurumlar İçin" section */}
      <SectionBackground tone="dark" glow="right" />
      <div className="landing-container mx-auto grid items-center gap-12 px-6 lg:grid-cols-[1fr_1.2fr]">
        <Reveal>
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
        </Reveal>

        <Reveal delay={0.08}>
          <div className="space-y-6 text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary-150 ring-1 ring-white/15">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-secondary-300" />
              Hemen başlayın
            </span>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Okuma Potansiyelinizi{" "}
              <span className="text-brand-secondary-150">Açığa Çıkarın</span>
            </h2>
            <p className="text-lg text-brand-tertiary-50">
              Başvuru formunu doldurun; ekibimiz size uygun eğitim grubunu
              ve paketi belirlemek için sizinle iletişime geçsin.
            </p>
            <ReassuranceRow className="justify-center lg:justify-start" />
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <Link href="/basvur" className="btn btn-primary btn-lg">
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
        </Reveal>
      </div>
    </section>
  );
}
