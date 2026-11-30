import Link from "next/link";
import ButtonIcon from "../buttonIcon";
import Reveal from "../reveal";
import SectionBackground from "../sectionBackground";

const items = [
  {
    title: "Öğrenci ve eğitmen hesapları",
    desc: "Kurumunuzun öğrenci ve eğitmen hesaplarını tek panelden oluşturun ve yönetin.",
  },
  {
    title: "Seviyeye göre ders planı",
    desc: "Her öğrenci kendi eğitim grubuna uygun ders ve egzersizlerle ilerler.",
  },
  {
    title: "İlerleme raporları",
    desc: "Okuma hızı ve anlama sonuçlarını öğrenci bazında takip edin.",
  },
  {
    title: "Başarı sertifikası",
    desc: "Eğitimi tamamlayan öğrencilere sertifika verilebilir.",
  },
];

export default function ForInstitutions() {
  return (
    <section
      id="kurumlar-icin"
      className="relative isolate overflow-hidden bg-brand-primary-150 py-24 text-white"
    >
      <SectionBackground tone="dark" glow="left" />
      <div className="landing-container mx-auto grid gap-12 px-6 lg:grid-cols-[1fr_1.4fr] lg:items-center">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary-150 ring-1 ring-white/15">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-secondary-300" />
            Okullar ve kurumlar için
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
            Sınıfınızın okuma gelişimini tek panelden yönetin
          </h2>
          <p className="mt-4 text-lg text-brand-tertiary-50">
            Eğitmenler öğrencilerin derslerini ve sonuçlarını görür; veliler ve
            yöneticiler gelişimi somut verilerle izler.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/kurumsal/iletisim"
              className="btn btn-primary"
            >
              Kurumsal Tanıtım İsteyin
              <ButtonIcon />
            </Link>
            <Link
              href="/bayilik"
              className="btn btn-ghost"
            >
              Bayilik Bilgisi
            </Link>
          </div>
        </Reveal>

        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((item, index) => (
            <li key={item.title}>
              <Reveal delay={index * 0.06} className="h-full">
                <div className="group h-full rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-brand-secondary-150/40">
                  <span className="font-oswald text-sm font-semibold text-brand-secondary-150">
                    0{index + 1}
                  </span>
                  <h3 className="mt-2 font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-brand-tertiary-50">{item.desc}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
