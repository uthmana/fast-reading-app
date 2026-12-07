import type { Metadata } from "next";
import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import { isFilled } from "../../(utils)/constants/landingContent";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni",
  description: `${companyInfo.name} tarafından işlenen kişisel veriler, işleme amaçları, hukuki sebepleri ve 6698 sayılı KVKK kapsamındaki haklarınız.`,
  alternates: { canonical: "/kurumsal/kvkk-aydinlatma-metni" },
};

/*
 * Notice under Article 10 of Law No. 6698 (KVKK), linked from every public
 * form. Written from what the forms and the platform actually collect; have
 * it reviewed legally when the processing changes. The data controller's
 * legal details come from companyInfo and are shown only when filled in.
 */

const controllerDetails = [
  { label: "Ünvan", value: companyInfo.legalName },
  { label: "Adres", value: companyInfo.address },
  { label: "MERSİS No", value: companyInfo.mersisNo },
  { label: "E-posta", value: companyInfo.email },
].filter((row) => isFilled(row.value));

const sections: { title: string; items?: string[]; text?: string }[] = [
  {
    title: "İşlenen Kişisel Veriler",
    items: [
      "Kimlik ve iletişim bilgileri: ad soyad, e-posta adresi, telefon numarası",
      "Başvuru bilgileri: başvuru türü (öğrenci kaydı, bayilik), eğitim grubu, kurum bilgileri ve mesajınız",
      "Platform hesabı bilgileri (hesap açılması halinde): kullanıcı adı, T.C. kimlik numarası, cinsiyet, sınıf ve eğitim grubu, eğitim başlangıç ve bitiş tarihleri, ücret bilgisi",
      "Eğitim performans bilgileri: okuma hızı, anlama oranı, test ve egzersiz sonuçları, ders ilerlemesi",
      "İşlem güvenliği bilgileri: oturum ve giriş kayıtları",
    ],
  },
  {
    title: "Kişisel Verilerin İşlenme Amaçları",
    items: [
      "Başvurunuzun değerlendirilmesi ve sizinle iletişime geçilmesi",
      "Deneme dersi, öğrenci kaydı veya bayilik sürecinin yürütülmesi",
      "Eğitim hizmetinin sunulması, ilerlemenin ölçülmesi ve raporlanması",
      "Sertifika düzenlenmesi ve doğrulanması",
      "Bilgi güvenliğinin sağlanması ve hukuki yükümlülüklerin yerine getirilmesi",
    ],
  },
  {
    title: "Toplama Yöntemi ve Hukuki Sebepler",
    text: "Kişisel verileriniz; internet sitemizdeki başvuru formları, platform hesabınız ve eğitim sırasında yaptığınız egzersizler aracılığıyla elektronik ortamda toplanır. Verileriniz, 6698 sayılı Kanun'un 5. maddesinin 2. fıkrasında yer alan; bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması (c), veri sorumlusunun hukuki yükümlülüğünü yerine getirebilmesi (ç) ve ilgili kişinin temel hak ve özgürlüklerine zarar vermemek kaydıyla veri sorumlusunun meşru menfaati (f) hukuki sebeplerine dayanılarak işlenir.",
  },
  {
    title: "Kişisel Verilerin Aktarılması",
    text: "Kişisel verileriniz; eğitim hizmetinin yürütülmesi amacıyla bağlı olduğunuz eğitim kurumu ve eğitmenlerinizle, hizmetin teknik altyapısını sağlayan barındırma ve bilişim hizmeti sağlayıcılarıyla ve talep halinde yetkili kamu kurum ve kuruluşlarıyla, Kanun'un 8. ve 9. maddelerindeki şartlara uygun olarak paylaşılabilir. Verileriniz pazarlama amacıyla üçüncü kişilere aktarılmaz.",
  },
  {
    title: "Saklama Süresi",
    text: "Kişisel verileriniz, işleme amacının gerektirdiği süre ve ilgili mevzuatta öngörülen süreler boyunca saklanır; bu sürelerin sonunda silinir, yok edilir veya anonim hale getirilir.",
  },
  {
    title: "Reşit Olmayan Kullanıcılar",
    text: "18 yaşından küçük öğrencilere ait başvurular ve hesaplar, veli veya eğitim kurumu aracılığıyla oluşturulmalıdır. Başvuru formunu bir öğrenci adına dolduruyorsanız, bu metni öğrencinin velisi olarak okuduğunuzu kabul edersiniz.",
  },
];

const rights = [
  "Kişisel verilerinizin işlenip işlenmediğini öğrenme",
  "İşlenmişse buna ilişkin bilgi talep etme",
  "İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme",
  "Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme",
  "Eksik veya yanlış işlenmişse düzeltilmesini isteme",
  "Kanun'un 7. maddesindeki şartlar çerçevesinde silinmesini veya yok edilmesini isteme",
  "Düzeltme, silme veya yok etme işlemlerinin verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme",
  "Münhasıran otomatik sistemlerle analiz edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme",
  "Kanuna aykırı işleme sebebiyle zarara uğramanız halinde zararın giderilmesini talep etme",
];

export default function KvkkNoticePage() {
  return (
    <section className="bg-brand-tertiary-10 py-16 text-black">
      <div className="mx-auto max-w-3xl px-6">
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-3xl font-bold">KVKK Aydınlatma Metni</h1>
          <p className="text-lg text-gray-600">
            6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında
            bilgilendirme
          </p>
        </div>

        <div className="mb-10 space-y-4 text-gray-700">
          <p>
            Bu aydınlatma metni, {companyInfo.name} hızlı okuma platformu ve
            internet sitesi üzerinden işlenen kişisel verileriniz hakkında 6698
            sayılı Kişisel Verilerin Korunması Kanunu&apos;nun
            (&quot;Kanun&quot;) 10. maddesi uyarınca veri sorumlusu sıfatıyla
            sizi bilgilendirmek amacıyla hazırlanmıştır.
          </p>
        </div>

        <div className="mb-10">
          <h2 className="mb-4 text-xl font-semibold">Veri Sorumlusu</h2>
          <p className="text-gray-700">
            {isFilled(companyInfo.legalName)
              ? companyInfo.legalName
              : companyInfo.name}
          </p>
          {controllerDetails.length ? (
            <dl className="mt-3 grid grid-cols-[auto,1fr] gap-x-4 gap-y-1 text-gray-700">
              {controllerDetails.map((row) => (
                <div key={row.label} className="contents">
                  <dt className="font-semibold">{row.label}</dt>
                  <dd className="min-w-0 break-words">{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        {sections.map((section) => (
          <div key={section.title} className="mb-10">
            <h2 className="mb-4 text-xl font-semibold">{section.title}</h2>
            {section.text ? (
              <p className="text-gray-700">{section.text}</p>
            ) : null}
            {section.items ? (
              <ul className="list-inside list-disc space-y-2 text-gray-700">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}

        <div className="mb-10">
          <h2 className="mb-4 text-xl font-semibold">
            Kanun&apos;un 11. Maddesi Kapsamındaki Haklarınız
          </h2>
          <ul className="list-inside list-disc space-y-2 text-gray-700">
            {rights.map((right) => (
              <li key={right}>{right}</li>
            ))}
          </ul>
        </div>

        <div className="mb-12 rounded-lg border bg-gray-50 p-6">
          <h2 className="mb-3 text-xl font-semibold">Başvuru</h2>
          <p className="text-gray-700">
            Haklarınıza ilişkin taleplerinizi, Veri Sorumlusuna Başvuru Usul ve
            Esasları Hakkında Tebliğ&apos;e uygun olarak, kimliğinizi tespit
            edici bilgilerle birlikte aşağıdaki e-posta adresine
            iletebilirsiniz. Talepleriniz en geç otuz gün içinde
            sonuçlandırılır.
          </p>
          <p className="mt-2">
            <strong>E-posta: </strong>
            <a
              href={`mailto:${companyInfo.email}`}
              className="text-blue-600 hover:underline"
            >
              {companyInfo.email}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
