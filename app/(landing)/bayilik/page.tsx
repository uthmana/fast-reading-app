import LandingForm from "@/app/(landing)/(utils)/components/form";
import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import { franchiseFields } from "./franchiseFields";

const EXTRA_DATA = { type: "FRANCHISE" };

export default function FranchisePage() {
  return (
    <section className="bg-brand-tertiary-10 py-16 text-black">
      <div className="container text-center mb-12 px-6">
        <h1 className="text-3xl font-bold">
          Kârlı Bir İş Fırsatını Kaçırmayın
        </h1>
        <p>
          {companyInfo?.name} bayilik modeliyle sürdürülebilir kazanç ve güçlü
          bir iş fırsatı seni bekliyor.
        </p>
      </div>
      <div className="container  mx-auto px-6 grid gap-12 lg:grid-cols-2">
        <div className="space-y-2">
          {/* Intro Card */}
          <div className="rounded-lg bg-white p-8 shadow-sm border border-brand-tertiary-50">
            <h3 className="text-lg font-semibold text-brand-primary-200 mb-3">
              Güçlü Bir Eğitim Markasıyla Yola Çıkın
            </h3>
            <p className="text-gray-700 text-base">
              Türkiye’nin hızlı okuma ve zihinsel gelişim alanında öne çıkan
              eğitim platformu <strong>{companyInfo?.name}</strong> ile kazançlı
              ve sürdürülebilir bir bayilik modeline adım atın.
            </p>
          </div>

          {/* Features */}
          <div className="grid gap-2">
            {[
              "Bilimsel temelli hızlı okuma ve odak geliştirme eğitimleri",
              "Güçlü marka altyapısı ve dijital platform desteği",
              "Eğitmen, içerik ve operasyonel süreçlerde kapsamlı destek",
              "Düşük operasyonel maliyet, ölçeklenebilir gelir modeli",
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-lg bg-white px-5 py-4  shadow-sm border border-brand-tertiary-50"
              >
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand-primary-100 text-white font-semibold">
                  ✓
                </span>
                <p className="text-gray-700">{item}</p>
              </div>
            ))}
          </div>

          {/* Closing Text */}
          <div className="rounded-lg bg-brand-primary-50/10 p-6">
            <p className="text-brand-primary-200 font-medium">
              Siz de büyüyen eğitim teknolojileri ekosisteminde yerinizi alın.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-white rounded-lg bg-brand-primary-100 px-8 py-5 shadow-sm tracking-tight border border-brand-tertiary-50 text-lg font-semibold mb-3">
            Formu hemen doldurun {companyInfo?.name} Bayilik fırsatını
            kaçırmayın
          </h3>

          <LandingForm
            fields={franchiseFields}
            extraData={EXTRA_DATA}
            apiPath="/api/registration"
            submitText="Gönder"
            className="rounded-lg bg-white p-8 text-gray-700 shadow-md"
          />
        </div>
      </div>
    </section>
  );
}
