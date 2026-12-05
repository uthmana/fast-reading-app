import Image from "next/image";
import Reveal from "./reveal";
import SectionHeading from "./sectionHeading";

// Screenshots are 1440×900 captures exported to ~1200px wide.
const SCREEN_WIDTH = 1200;
const SCREEN_HEIGHT = 750;

const screens = [
  {
    src: "/images/screens/student-home.webp",
    alt: "Öğrenci paneli ana sayfası: okuma hızı, anlama ve ders ilerlemesi grafikleri",
    title: "Öğrenci paneli",
    desc: "Hız, anlama ve ders ilerlemesi tek ekranda.",
  },
  {
    src: "/images/screens/admin-students.webp",
    alt: "Kurum paneli öğrenci listesi",
    title: "Kurum paneli",
    desc: "Öğrencileri, grupları ve ilerlemeyi yönetin.",
  },
  {
    src: "/images/screens/certificate.webp",
    alt: "Kurs tamamlama sertifikası",
    title: "Sertifika",
    desc: "Kursu bitiren öğrenciye doğrulanabilir sertifika.",
  },
];

/** Hero bottom: screenshots of the student portal, admin panel and certificate. */
export default function Product() {
  return (
    <div className="mx-auto my-16 w-full px-6">
      <SectionHeading
        tone="dark"
        eyebrow="Platform"
        title="Öğrenciden kuruma, tek platform"
        description="Öğrenci kendi gelişimini takip eder, kurum tüm öğrencilerini yönetir, kursu bitiren doğrulanabilir sertifikasını alır."
        className="mb-12"
      />
      <ul className="landing-container mx-auto grid gap-6 md:grid-cols-3">
        {screens.map((screen, index) => (
          <li
            key={screen.src}
            className={`min-w-0 ${index === 1 ? "md:-translate-y-4" : ""}`}
          >
            <Reveal delay={index * 0.1}>
              <div className="rounded-2xl border border-white/15 bg-white/5 p-2 backdrop-blur-sm">
                <div aria-hidden="true" className="flex gap-1.5 px-2 pb-2 pt-1">
                  <span className="h-2 w-2 rounded-full bg-white/30" />
                  <span className="h-2 w-2 rounded-full bg-white/30" />
                  <span className="h-2 w-2 rounded-full bg-white/30" />
                </div>
                <Image
                  src={screen.src}
                  alt={screen.alt}
                  width={SCREEN_WIDTH}
                  height={SCREEN_HEIGHT}
                  sizes="(min-width: 1152px) 368px, (min-width: 768px) 33vw, calc(100vw - 48px)"
                  className="h-auto w-full rounded-xl"
                />
              </div>

              <div className="mt-4 flex gap-3 px-1 text-white">
                <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-brand-secondary-150 text-sm font-bold text-brand-primary-200">
                  {index + 1}
                </span>
                <div>
                  <p className="font-semibold">{screen.title}</p>
                  <p className="text-sm text-brand-tertiary-50">{screen.desc}</p>
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
