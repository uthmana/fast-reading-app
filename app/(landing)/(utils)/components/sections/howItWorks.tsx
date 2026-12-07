import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import Image from "next/image";
import Link from "next/link";
import ButtonIcon from "../buttonIcon";
import Reveal from "../reveal";
import SectionBackground from "../sectionBackground";
import SectionHeading from "../sectionHeading";

const steps = [
  {
    title: "Seviye Belirleme ve Kişisel Başlangıç",
    desc: "Eğitim, okuma hızınızı ve anlama düzeyinizi ölçen kısa bir değerlendirme ile başlar.",
  },
  {
    title: "Günlük Kısa ve Etkili Egzersizler",
    desc: "Günde ortalama 15–20 dakikalık egzersizlerle göz, dikkat ve algı becerileri geliştirilir.",
  },
  {
    title: "Odaklanma ve Anlayarak Okuma",
    desc: "Dikkat dağınıklıkları azaltılır; metni daha hızlı, doğru ve akıcı okuma becerisi kazandırılır.",
  },
  {
    title: "Gelişim ve Performans Takibi",
    desc: "Her okuma testinde hızınız (kelime/dakika) ve anlama oranınız kaydedilir; eğitmeniniz gelişiminizi raporlardan takip eder.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="nasil-calisir"
      className="relative isolate overflow-hidden bg-brand-tertiary-10 py-24"
    >
      <SectionBackground glow="center" />
      <div className="landing-container px-6">
        <SectionHeading
          eyebrow="4 adımda"
          title={<>{companyInfo?.name} Nasıl Çalışır?</>}
          description={`${companyInfo?.name}, bilimsel okuma tekniklerini dijital egzersizlerle birleştirerek okuma hızınızı ve anlama becerinizi adım adım geliştirir.`}
        />

        <div className="mt-14 grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="relative mx-auto max-w-[520px]">
              <div className="absolute -inset-4 -z-10 rounded-[2rem] border border-brand-primary-100/10 bg-white/40" />
              <Image
                src="/images/online-study.webp"
                alt={`${companyInfo?.name} eğitim süreci`}
                // Real file is 887×591; keep the ratio so no space jumps on load.
                width={520}
                height={347}
                sizes="(min-width: 1024px) 520px, 100vw"
                className="rounded-2xl shadow-[0_30px_60px_-30px_rgba(11,37,69,0.45)]"
              />
            </div>
          </Reveal>

          <ol className="relative space-y-5">
            {/* Timeline rail */}
            <span
              aria-hidden="true"
              className="absolute bottom-6 left-[1.4rem] top-6 w-px bg-gradient-to-b from-brand-primary-100/40 via-brand-secondary-150/60 to-brand-primary-100/10"
            />
            {steps.map((item, index) => (
              <li key={item.title} className="relative">
                <Reveal delay={index * 0.08}>
                  <div className="flex gap-4">
                    <span className="relative z-10 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-white font-oswald text-lg font-semibold text-brand-primary-100 shadow-md ring-1 ring-brand-primary-100/15">
                      {index + 1}
                    </span>
                    <div className="premium-card flex-1 p-5">
                      <h3 className="font-semibold text-brand-primary-150">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-gray-700">{item.desc}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        <Reveal className="mt-16">
          <div className="mx-auto flex max-w-3xl flex-col items-center justify-between gap-5 rounded-2xl bg-white/70 p-6 text-center ring-1 ring-brand-primary-100/10 backdrop-blur-sm sm:flex-row sm:text-left">
            <p className="text-gray-700">
              {companyInfo?.name} ile okuma hızınızı ve anlama becerinizi
              geliştirmeye hazır mısınız?
            </p>
            <Link
              href="/basvur"
              className="btn btn-navy flex-shrink-0"
            >
              Hemen Başla
              <ButtonIcon />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
