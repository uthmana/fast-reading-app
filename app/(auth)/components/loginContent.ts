export type Portal = "student" | "institution";

type PortalContent = {
  title: string;
  subtitle: string;
  headline: string;
  description: string;
  benefits: string[];
  switchText: string;
  switchLabel: string;
  switchHref: string;
};

export const loginContent: Record<Portal, PortalContent> = {
  student: {
    title: "Öğrenci Girişi",
    subtitle: "Derslerine ve egzersizlerine kaldığın yerden devam et.",
    headline: "Daha hızlı oku, daha iyi anla.",
    description:
      "Kişisel ders planın, egzersizlerin ve ilerleme raporların seni bekliyor.",
    benefits: [
      "Seviyene göre hazırlanmış günlük dersler",
      "Göz, beyin ve kelime egzersizleri",
      "Okuma hızı ve anlama ilerleme raporu",
    ],
    switchText: "Eğitmen veya kurum musunuz?",
    switchLabel: "Kurum girişi",
    switchHref: "/kurum-giris",
  },
  institution: {
    title: "Kurum / Eğitmen Girişi",
    subtitle: "Kurum yönetim paneline giriş yapın.",
    headline: "Öğrencilerinizin gelişimini tek panelden yönetin.",
    description:
      "Sınıflarınızı oluşturun, ders planlarını atayın ve sonuçları takip edin.",
    benefits: [
      "Öğrenci, eğitmen ve sınıf yönetimi",
      "Öğrenci bazında detaylı ilerleme raporları",
      "Çalışma grubuna göre hazır ders planları",
    ],
    switchText: "Öğrenci misiniz?",
    switchLabel: "Öğrenci girişi",
    switchHref: "/ogrenci-giris",
  },
};
