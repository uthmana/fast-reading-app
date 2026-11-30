import type { Metadata } from "next";
import Link from "next/link";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import { isFilled } from "../../(utils)/constants/landingContent";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: `${companyInfo.name}, okuma hızını ve anlama becerisini birlikte geliştiren bilim temelli bir dijital hızlı okuma eğitim platformudur.`,
  alternates: { canonical: "/kurumsal/hakkimizda" },
};


const companyDetails = [
  { label: "Ünvan", value: companyInfo.legalName },
  { label: "Adres", value: companyInfo.address },
  {
    label: "Vergi Dairesi / No",
    value:
      companyInfo.taxOffice && companyInfo.taxNo
        ? `${companyInfo.taxOffice} / ${companyInfo.taxNo}`
        : "",
  },
  { label: "MERSİS No", value: companyInfo.mersisNo },
  { label: "E-posta", value: companyInfo.email },
  { label: "Telefon", value: companyInfo.phone },
].filter((item) => isFilled(item.value));

export default function AboutPage() {
  return (
    <section className="bg-brand-tertiary-10 py-16 text-black">
      <div className="max-w-3xl mx-auto space-y-10 mb-10">
        <h1 className="text-center text-3xl font-bold">Hakkımızda</h1>
        <p>
          {companyInfo?.name}, bireylerin okuma hızını ve anlama becerisini
          birlikte geliştirmeyi amaçlayan, bilim temelli bir dijital eğitim
          platformudur. Günümüzün yoğun bilgi akışı içinde, daha hızlı ve
          verimli öğrenmenin bir ayrıcalık değil, bir ihtiyaç olduğuna
          inanıyoruz.
        </p>
        <p>
          Platformumuz; doğru göz hareketleri, dikkat yönetimi ve algı
          geliştirme tekniklerini, kısa ve etkili dijital egzersizlerle bir
          araya getirir. {companyInfo?.name}, yalnızca hızlı okumayı değil,
          anlayarak okuma, odaklanma ve zihinsel netlik kazanmayı hedefler.
        </p>
        <p>
          Her seviyeden öğrenci ve yetişkin için özel olarak tasarlanan eğitim
          yapımız; seviye belirleme, kişiselleştirilmiş içerik ve düzenli
          performans takibiyle ilerler. Kullanıcılarımız, günlük kısa
          çalışmalarla sürdürülebilir gelişim elde eder.
        </p>
        <p>
          {companyInfo?.name} olarak amacımız; öğrenmeyi daha verimli, daha
          erişilebilir ve daha keyifli hale getirerek bireylerin akademik ve
          kişisel gelişim yolculuğuna kalıcı katkı sağlamaktır.
        </p>

        <p>
          Eğitim sürecini yürüten ekibimizle tanışmak için{" "}
          <Link
            href="/#egitmenlerimiz"
            className="font-semibold text-brand-primary-100 hover:underline"
          >
            Eğitmenlerimiz
          </Link>{" "}
          bölümüne göz atabilirsiniz.
        </p>

        {companyDetails.length > 0 && (
          <div className="rounded-lg border bg-white p-6">
            <h2 className="mb-4 text-xl font-semibold">Şirket Bilgileri</h2>
            <dl className="grid gap-x-6 gap-y-2 text-gray-700 sm:grid-cols-[max-content_1fr]">
              {companyDetails.map((item) => (
                <div key={item.label} className="contents">
                  <dt className="font-semibold">{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
