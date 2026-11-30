import Icon from "@/app/(ogrenci)/ogrenci/(utils)/components/icons/Icon";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import Reveal from "../reveal";
import SectionBackground from "../sectionBackground";
import SectionHeading from "../sectionHeading";

const features: { title: string; desc: string; icon: "lesson" | "eye" | "brain" | "test" | "book" | "text" }[] = [
  {
    title: "Zamanı Daha Verimli Kullanın",
    desc: "Okuma süresini kısaltarak aynı sürede daha fazla bilgiye ulaşmanızı sağlar.",
    icon: "lesson",
  },
  {
    title: "Göz ve Beyin Uyumu",
    desc: "Göz egzersizleri, satır takibini ve göz–beyin uyumunu düzenli hâle getirir.",
    icon: "eye",
  },
  {
    title: "Güçlü Odaklanma",
    desc: "Metne odaklanmayı destekleyen çalışmalarla dikkat dağınıklığını azaltır.",
    icon: "brain",
  },
  {
    title: "Daha Uzun Dikkat Süresi",
    desc: "Düzenli pratikle okuma sırasında dikkatinizi daha uzun süre koruyabilirsiniz.",
    icon: "test",
  },
  {
    title: "Ölçülen Anlama Oranı",
    desc: "Okuma testlerinde hızın yanında anlama soruları da ölçülür ve raporlanır.",
    icon: "book",
  },
  {
    title: "Sınavlarda Zaman Yönetimi",
    desc: "Soruları daha hızlı okuyup anlamak, sınavda zaman baskısını hafifletir.",
    icon: "text",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="relative isolate overflow-hidden bg-white py-24"
    >
      <SectionBackground glow="right" fade="radial" />
      <div className="landing-container px-6">
        <SectionHeading
          eyebrow="Faydalar"
          title={<>{companyInfo?.name}’in Faydaları</>}
          description={`${companyInfo?.name}, okuma hızınızı artırırken anlama, odaklanma ve zaman yönetimi becerilerinizi birlikte geliştirir.`}
        />

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((item, index) => (
            <Reveal key={item.title} delay={(index % 3) * 0.08} className="h-full">
              <div className="premium-card group flex h-full gap-4 p-6">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary-50 to-brand-primary-150 shadow-[0_8px_20px_-8px_rgba(29,78,137,0.7)] transition group-hover:scale-105">
                  <Icon
                    name={item.icon}
                    className="h-7 w-7"
                    stroke="white"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-brand-primary-150">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-gray-700">{item.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
