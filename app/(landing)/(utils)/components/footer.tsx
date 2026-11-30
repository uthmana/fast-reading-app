import Link from "next/link";
import YearNow from "./yearNow";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import Icon from "@/app/(ogrenci)/ogrenci/(utils)/components/icons/Icon";
import { contact, isFilled } from "../constants/landingContent";

const socialLinks = [
  { label: "Instagram", href: companyInfo.social?.instagram },
  { label: "YouTube", href: companyInfo.social?.youtube },
  { label: "LinkedIn", href: companyInfo.social?.linkedin },
].filter((link): link is { label: string; href: string } => isFilled(link.href));

const legalLine = [
  companyInfo.legalName,
  companyInfo.taxOffice && companyInfo.taxNo
    ? `${companyInfo.taxOffice} V.D. ${companyInfo.taxNo}`
    : "",
  companyInfo.mersisNo ? `MERSİS: ${companyInfo.mersisNo}` : "",
]
  .filter(isFilled)
  .join(" · ");

export default function Footer() {
  return (
    <footer className="bg-brand-primary-200 text-brand-tertiary-50">
      {/* Main footer */}
      <div className="mx-auto landing-container px-6 py-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <div className="text-xl font-bold text-white">
            <Icon name="logo" logoText={companyInfo.logo} className="h-10" />
          </div>
          <p className="mt-4 text-base leading-relaxed">
            {companyInfo.name}, öğrenciler ve eğitmenler için geliştirilmiş
            modern hızlı okuma ve odaklanma eğitim platformudur.
          </p>
          {socialLinks.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-3 text-sm">
              {socialLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-white/20 px-3 py-1.5 hover:border-brand-secondary-150 hover:text-brand-secondary-150 transition"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="font-semibold text-white mb-4">Hızlı Bağlantılar</h2>
          <ul className="space-y-2 text-base">
            <li>
              <Link
                href="/#hizliokuma"
                className="hover:text-brand-secondary-150 transition"
              >
                Hızlı Okuma
              </Link>
            </li>
            <li>
              <Link
                href="/#egitim-grubu"
                className="hover:text-brand-secondary-150 transition"
              >
                Eğitim Grubu
              </Link>
            </li>

            <li>
              <Link
                href="/#nasil-calisir"
                className="hover:text-brand-secondary-150 transition"
              >
                Nasıl Çalışır
              </Link>
            </li>
            <li>
              <Link
                href="/#egitmenlerimiz"
                className="hover:text-brand-secondary-150 transition"
              >
                Eğitmenlerimiz
              </Link>
            </li>

            <li>
              <Link
                href="/#kurumlar-icin"
                className="hover:text-brand-secondary-150 transition"
              >
                Kurumlar İçin
              </Link>
            </li>
            <li>
              <Link
                href="/#sss"
                className="hover:text-brand-secondary-150 transition"
              >
                Sık Sorulan Sorular
              </Link>
            </li>
            <li>
              <Link
                href="/bayilik"
                className="block hover:text-brand-secondary-150 transition"
              >
                Bayilik
              </Link>
            </li>
          </ul>
        </div>

        {/* Corporate */}
        <div>
          <h2 className="font-semibold text-white mb-4">Kurumsal</h2>
          <ul className="space-y-2 text-base">
            <li>
              <Link
                href="/kurumsal/hakkimizda"
                className="hover:text-brand-secondary-150 transition"
              >
                Hakkımızda
              </Link>
            </li>
            <li>
              <Link
                href="/kurumsal/gizlilik-politikasi"
                className="hover:text-brand-secondary-150 transition"
              >
                Gizlilik Politikası
              </Link>
            </li>
            <li>
              <Link
                href="/kurumsal/kullanim-sartlari"
                className="hover:text-brand-secondary-150 transition"
              >
                Kullanım Şartları
              </Link>
            </li>
            <li>
              <Link
                href="/kurumsal/iletisim"
                className="hover:text-brand-secondary-150 transition"
              >
                İletişim
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h2 className="font-semibold text-white mb-4">İletişim</h2>
          <address className="not-italic space-y-2 text-base">
            {contact.phone && (
              <p>
                <a href={contact.phoneHref} className="hover:text-brand-secondary-150 transition">
                  {contact.phone}
                </a>
              </p>
            )}
            {contact.email && (
              <p>
                <a href={`mailto:${contact.email}`} className="hover:text-brand-secondary-150 transition">
                  {contact.email}
                </a>
              </p>
            )}
            {isFilled(companyInfo.address) && (
              <p className="text-sm leading-relaxed">
                {isFilled(companyInfo.mapUrl) ? (
                  <a
                    href={companyInfo.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-brand-secondary-150 transition"
                  >
                    {companyInfo.address}
                  </a>
                ) : (
                  companyInfo.address
                )}
              </p>
            )}
            {isFilled(companyInfo.workingHours) && (
              <p className="text-sm">{companyInfo.workingHours}</p>
            )}
          </address>

          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            <Link
              href="/ogrenci-giris"
              className="btn btn-primary btn-sm"
            >
              Öğrenci Giriş
            </Link>
            <Link
              href="/kurum-giris"
              className="btn btn-ghost btn-sm"
            >
              Eğitmen Giriş
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto landing-container px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <div className="text-center sm:text-left">
            <span>
              © <YearNow /> {companyInfo.name}. Tüm hakları saklıdır.
            </span>
            {legalLine && (
              <p className="mt-1 text-xs text-brand-tertiary-100/80">{legalLine}</p>
            )}
          </div>

          <div className="flex gap-4">
            <Link
              href="/kurumsal/gizlilik-politikasi"
              className="hover:text-brand-secondary-150 hover:underline transition"
            >
              Gizlilik Politikası
            </Link>
            <Link
              href="/kurumsal/kullanim-sartlari"
              className="hover:text-brand-secondary-150  hover:underline  transition"
            >
              Kullanım Şartları
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
