import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";

/**
 * Single place for the landing page's real-world content.
 * Sections render a block only when its data is filled in, so an empty or
 * placeholder value is hidden instead of shown to visitors.
 */

/** True for a real value; false for empty strings and placeholders like "XX". */
export const isFilled = (value?: string | null): value is string =>
  !!value && value.trim() !== "" && !/X{2,}|0{3} 0{2} 0{2}/i.test(value);

/** The KVKK notice (aydınlatma metni) every public form links to. */
export const KVKK_NOTICE_PATH = "/kurumsal/kvkk-aydinlatma-metni";

export const contact = {
  phone: isFilled(companyInfo.phone) ? companyInfo.phone : "",
  phoneHref: isFilled(companyInfo.phone)
    ? `tel:${companyInfo.phone.replace(/\s/g, "")}`
    : "",
  email: isFilled(companyInfo.email) ? companyInfo.email : "",
  whatsappHref: isFilled(companyInfo.whatsapp)
    ? `https://wa.me/${companyInfo.whatsapp.replace(/\D/g, "")}`
    : "",
};

export type Partner = {
  name: string;
  /** Path under /public, e.g. "/images/partners/ufuk-koleji.svg" */
  logo?: string;
  url?: string;
};

// TODO(content): confirm these are real partners (with permission to show
// them) and add logo files under /public/images/partners.
export const partners: Partner[] = [
  { name: "Bilim Akademi" },
  { name: "Ufuk Koleji" },
  { name: "Nova Eğitim" },
  { name: "Yıldız Okulları" },
  { name: "Adım Akademi" },
  { name: "Eğitim Vakfı" },
];

export type Teacher = {
  name: string;
  title: string;
  city?: string;
  image: string;
  /** Certificates, degrees, years of experience — one short line each. */
  credentials?: string[];
  bio?: string;
};

// TODO(content): replace with real photos, credentials and bios.
export const teachers: Teacher[] = [
  {
    name: "Mahmut Albey",
    title: "Hızlı Okuma Uzmanı",
    city: "İstanbul",
    image: "/images/teacher/person01.jpeg",
    credentials: [],
    bio: "",
  },
  {
    name: "Ali Güvenç",
    title: "Hızlı Okuma Uzmanı",
    city: "Ankara",
    image: "/images/teacher/person02.jpeg",
    credentials: [],
    bio: "",
  },
  {
    name: "Dr. Yılmaz Mert",
    title: "Hızlı Okuma Uzmanı",
    city: "Kayseri",
    image: "/images/teacher/person03.jpeg",
    credentials: [],
    bio: "",
  },
];

/** Short, verifiable product facts shown under the main CTAs. */
export const reassurances = [
  "Yaşa ve seviyeye göre içerik",
  "Eğitmen takibi ve ilerleme raporu",
  "Kurulum gerekmez, tarayıcıdan çalışır",
];

export const faqs = [
  {
    q: "Gerçekten hızlı okuma mümkün mü?",
    a: "Evet. Doğru teknikler ve düzenli egzersizlerle okuma hızı geliştirilebilir. Program, gereksiz geri dönüşleri ve içinden seslendirmeyi azaltan göz ve dikkat egzersizlerine dayanır.",
  },
  {
    q: "Hızlı okuma anlama oranını düşürür mü?",
    a: "Programımız hızı tek başına hedeflemez. Okuma testlerinde hızın yanında anlama soruları da ölçülür; böylece hız artarken anlamanın korunup korunmadığını kendi sonuçlarınızda görürsünüz.",
  },
  {
    q: "Ne kadar sürede sonuç almaya başlarım?",
    a: "Gelişim kişiden kişiye ve düzenli çalışmaya göre değişir. Okuma hızınız ve anlama oranınız her testte kaydedilir; ilerlemenizi tahminle değil, kendi rakamlarınızla takip edersiniz.",
  },
  {
    q: "Günde ne kadar süre ayırmam gerekiyor?",
    a: "Günde ortalama 15–20 dakikalık düzenli çalışma önerilir. Dersler kısa egzersizlerden oluştuğu için günlük rutine kolayca eklenebilir.",
  },
  {
    q: "Ücretli mi? Deneme imkânı var mı?",
    a: "Bireysel ve kurumsal kullanım seçeneklerimiz vardır. Başvuru formunu doldurduğunuzda ekibimiz sizinle iletişime geçerek size uygun paketi ve deneme imkânını paylaşır.",
  },
  {
    q: "Hangi cihazlarda çalışır?",
    a: "Platform internet tarayıcısı üzerinden çalışır; bilgisayar, tablet ve telefonda ek bir uygulama kurmadan kullanılabilir. Göz egzersizleri için bilgisayar veya tablet ekranı önerilir.",
  },
  {
    q: "Kurum olarak nasıl başlayabiliriz?",
    a: "Okul ve eğitim kurumları için öğrenci ve eğitmen hesapları, sınıf bazlı takip ve raporlama sunuyoruz. İletişim sayfasından bize ulaşın; kurumunuza özel bir tanıtım planlayalım.",
  },
  {
    q: "Öğrenci verileri nasıl korunuyor?",
    a: "Öğrenci hesapları kurum veya eğitmen tarafından oluşturulur ve her kurum yalnızca kendi öğrencilerinin verilerini görebilir. Kişisel veriler Gizlilik Politikamız kapsamında işlenir.",
  },
];
