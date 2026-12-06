import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";

export type NavItem = {
  label: string;
  href?: string;
  children?: NavItem[];
};

export const routes: NavItem[] = [
  {
    label: "Hızlı Okuma",
    href: "/#hizliokuma",
    children: [
      { label: "Hızlı Okuma Tarihçesi", href: "/blog/hizli-okuma-tarihcesi" },
      { label: "Anlayarak Hızlı Okuma", href: "/blog/anlayarak-hizli-okuma" },
      { label: "Eğitim Şeklimiz", href: "/blog/egitim-sekilimiz" },
      {
        label: `Neden ${companyInfo?.name}?`,
        href: `/blog/neden-${companyInfo?.name?.toLowerCase()}`,
      },
    ],
  },
  {
    label: "Eğitim Grubu",
    href: "/#egitim-grubu",
  },
  {
    label: "Eğitmenlerimiz",
    href: "/#egitmenlerimiz",
  },
  {
    label: "Bayilik",
    href: "/bayilik",
  },
  {
    label: "Kurumsal",
    children: [
      { label: "Hakkımızda", href: "/kurumsal/hakkimizda" },
      { label: "Gizlilik Politikası", href: "/kurumsal/gizlilik-politikasi" },
      { label: "KVKK Aydınlatma Metni", href: "/kurumsal/kvkk-aydinlatma-metni" },
      { label: "Kullanım Şartları", href: "/kurumsal/kullanim-sartlari" },
      { label: "İletişim", href: "/kurumsal/iletisim" },
    ],
  },
];

const childrenOf = (label: string) =>
  routes.find((item) => item.label === label)?.children ?? [];

export type FooterColumn = { title: string; links: NavItem[] };

/** Footer link columns; blog and Kurumsal links come from the header routes. */
export const footerColumns: FooterColumn[] = [
  {
    title: "Platform",
    links: [
      { label: "Hızlı Okuma", href: "/#hizliokuma" },
      { label: "Eğitim Grubu", href: "/#egitim-grubu" },
      { label: "Nasıl Çalışır", href: "/#nasil-calisir" },
      { label: "Kurumlar İçin", href: "/#kurumlar-icin" },
      { label: "Eğitmenlerimiz", href: "/#egitmenlerimiz" },
      { label: "Güvenlik", href: "/#guvenlik" },
      { label: "Sık Sorulan Sorular", href: "/#sss" },
    ],
  },
  { title: "Kaynaklar", links: childrenOf("Hızlı Okuma") },
  {
    title: "Kurumsal",
    links: [...childrenOf("Kurumsal"), { label: "Bayilik", href: "/bayilik" }],
  },
];
