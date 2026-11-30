import Link from "next/link";
import Reveal from "../reveal";
import SectionBackground from "../sectionBackground";
import SectionHeading from "../sectionHeading";

// Keep every statement here verifiable against how the platform works.
const points = [
  {
    title: "Hesaplar kurum tarafından açılır",
    desc: "Öğrenci hesapları kurum veya eğitmen tarafından oluşturulur; öğrenciler açık kayıtla platforma katılmaz.",
  },
  {
    title: "Her kurum yalnızca kendi verisini görür",
    desc: "Kurumlar ve eğitmenler sadece kendi öğrencilerinin ders ve sonuç bilgilerine erişebilir.",
  },
  {
    title: "Reklamsız öğrenme ortamı",
    desc: "Platformda reklam gösterilmez; öğrencinin dikkati yalnızca egzersizlerde kalır.",
  },
];

export default function Safety() {
  return (
    <section
      id="guvenlik"
      className="relative isolate overflow-hidden bg-white py-24"
    >
      <SectionBackground fade="radial" />
      <div className="landing-container px-6">
        <SectionHeading
          align="left"
          eyebrow="Güven"
          title="Güvenlik ve Gizlilik"
          description="Kullanıcılarımızın önemli bir kısmı öğrenci. Verilerini korumayı platformun temel bir parçası olarak görüyoruz."
        />

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {points.map((point, index) => (
            <Reveal key={point.title} delay={index * 0.08} className="h-full">
              <div className="premium-card h-full p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary-50 to-brand-primary-150 text-white shadow-[0_8px_20px_-8px_rgba(29,78,137,0.7)]">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3 4 6v6c0 4.4 3.4 8.4 8 9 4.6-.6 8-4.6 8-9V6l-8-3Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </span>
                <h3 className="mt-4 text-lg font-semibold text-brand-primary-150">
                  {point.title}
                </h3>
                <p className="mt-2 text-gray-700">{point.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mt-10 text-gray-700">
          Ayrıntılar için{" "}
          <Link
            href="/kurumsal/gizlilik-politikasi"
            className="font-semibold text-brand-primary-100 underline-offset-4 hover:underline"
          >
            Gizlilik Politikası
          </Link>{" "}
          sayfamızı inceleyebilirsiniz.
        </p>
      </div>
    </section>
  );
}
