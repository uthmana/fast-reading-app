import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import Image from "next/image";
import Link from "next/link";
import Reveal from "../reveal";
import SectionBackground from "../sectionBackground";
import SectionHeading from "../sectionHeading";

const audience = [
  {
    group: "İlkokul (2–3)",
    desc: "2. ve 3. sınıf öğrencileri için okuma becerilerini güçlendirmeye yönelik, temel alışkanlıkları kazandıran özel bir eğitim programıdır.",
    image: "/images/studygroup/cretch.jpg",
  },
  {
    group: "İlkokul (4)",
    desc: "4. sınıf öğrencilerine yönelik olarak hazırlanan bu grup, okuma hızını ve anlama becerisini birlikte geliştirmeyi hedefler.",
    image: "/images/studygroup/primary.jpg",
  },
  {
    group: "Ortaokul",
    desc: "Ortaokul seviyesindeki öğrenciler için yaş ve seviye uyumlu metinlerle desteklenen yapılandırılmış bir eğitim sunulur.",
    image: "/images/studygroup/middle.jpg",
  },
  {
    group: "Lise",
    desc: "Lise öğrencilerinin sınav ve ders yükünü daha verimli yönetebilmesi için hız ve odaklanma odaklı bir eğitim grubudur.",
    image: "/images/studygroup/secondary.jpg",
  },
  {
    group: "Üniversite",
    desc: "Yoğun okuma gerektiren akademik süreçler için üniversite öğrencilerine özel, ileri seviye okuma teknikleri sunar.",
    image: "/images/studygroup/university.jpg",
  },
  {
    group: "Doktora",
    desc: "Akademik araştırma, tez çalışmaları ve sınav hazırlıkları için derin odaklanma ve hızlı analiz becerilerini geliştirmeye yöneliktir.",
    image: "/images/studygroup/phd.jpg",
  },
  {
    group: "Genel Okuyucular",
    desc: "Günlük okuma alışkanlığını geliştirmek ve daha kısa sürede daha fazla bilgiye ulaşmak isteyen herkes için uygundur.",
    image: "/images/studygroup/general.jpg",
  },
  {
    group: "Disleksi",
    desc: "Okuma sürecini kolaylaştırmaya yönelik, bireysel ilerlemeyi destekleyen özel egzersizlerle hazırlanmış bir programdır.",
    image: "/images/studygroup/disleksi.jpg",
  },
];

export default function Audience() {
  return (
    <section
      id="egitim-grubu"
      className="relative isolate overflow-hidden bg-white py-24"
    >
      <SectionBackground glow="left" fade="radial" />
      <div className="landing-container px-6">
        <SectionHeading
          align="left"
          eyebrow="Eğitim grupları"
          title="Kimler İçin?"
          description={`${companyInfo?.name} eğitim grupları yaş ve seviyeye göre hazırlanır. Her katılımcı kendi düzeyine uygun içeriklerle okuma hızını ve anlama becerisini geliştirir.`}
        />

        <div className="mt-14 w-full mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 items-stretch">
          {audience.map((item, index) => (
            <Reveal
              key={item.group}
              delay={(index % 4) * 0.07}
              className="h-full"
            >
              <Link
                href="/basvur"
                className="premium-card group flex h-full flex-col overflow-hidden font-medium focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-primary-50"
              >
                {/* Image (decorative: the group name is the link text) */}
                <div className="relative w-full min-h-[160px] sm:min-h-[220px]">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 270px, (min-width: 768px) 33vw, 50vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Mobile: text below the image (touch devices can't hover) */}
                <div className="flex-1 space-y-1 p-3 sm:hidden">
                  <h3 className="text-base text-brand-primary-150">
                    {item.group}
                  </h3>
                  <p className="text-xs text-gray-700">{item.desc}</p>
                </div>

                {/* sm+: sliding overlay on hover/focus */}
                <div
                  className="
                absolute left-0 bottom-0 hidden h-full w-full sm:block
                bg-gradient-to-t from-brand-primary-200/95 via-brand-primary-150/85 to-brand-primary-150/60
                px-4 py-3 space-y-2 text-white
                transform translate-y-[calc(100%-50px)]
                transition-transform duration-300 ease-out
                group-hover:translate-y-0 group-focus-visible:translate-y-0"
                >
                  <h3 className="text-lg truncate drop-shadow-xl">
                    {item.group}
                  </h3>
                  <p className="text-sm drop-shadow-xl">{item.desc}</p>
                </div>
                <span className="sr-only"> – başvur</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
