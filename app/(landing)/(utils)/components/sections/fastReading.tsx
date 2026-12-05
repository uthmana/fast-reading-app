import VideoFacade from "@/app/(ogrenci)/ogrenci/(utils)/components/youtubeEmbed/videoFacade";
import Reveal from "../reveal";
import SectionBackground from "../sectionBackground";
import SectionHeading from "../sectionHeading";

const points = [
  "Bir metni anlamından ödün vermeden daha kısa sürede okuyabilme becerisidir; doğru teknikler ve düzenli çalışmayla geliştirilir.",
  "Okuma sırasındaki gereksiz duraksama ve geri dönüşleri azaltarak göz ile zihnin daha uyumlu çalışmasını sağlar.",
  "Zamandan tasarruf ederken daha fazla içeriğe ulaşmanızı, öğrenmeyi daha verimli ve sürdürülebilir kılmanızı sağlar.",
];

export default function FastReading() {
  return (
    <section
      id="hizliokuma"
      className="relative isolate overflow-hidden bg-brand-tertiary-10 py-24"
    >
      <SectionBackground glow="left" />
      <div className="landing-container px-6">
        <SectionHeading
          align="left"
          eyebrow="Temel bilgi"
          title="Hızlı Okuma Nedir?"
          description="Hızlı okuma; göz, dikkat ve anlama becerilerini birlikte çalıştıran, ölçülebilir bir okuma yöntemidir."
        />

        <div className="mt-14 grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
          <Reveal>
            <div className="rounded-[1.75rem] bg-gradient-to-br from-brand-primary-100/30 via-white to-brand-secondary-150/40 p-[1px] shadow-[0_30px_60px_-30px_rgba(11,37,69,0.45)]">
              <VideoFacade
                videoId="EdbHwXRiDao"
                title="Hızlı okuma nedir?"
                className="rounded-[1.7rem]"
              />
            </div>
          </Reveal>

          <ul className="space-y-4">
            {points.map((point, index) => (
              <li key={index}>
                <Reveal delay={0.08 * index}>
                  <div className="premium-card flex gap-4 p-5">
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-brand-secondary-50 font-oswald text-lg font-semibold text-brand-secondary-300">
                    0{index + 1}
                  </span>
                  <p className="leading-relaxed text-gray-700">{point}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
