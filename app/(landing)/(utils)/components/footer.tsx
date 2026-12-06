import Link from "next/link";
import type { IconType } from "react-icons";
import { FaInstagram, FaLinkedinIn, FaWhatsapp, FaYoutube } from "react-icons/fa";
import { MdAccessTime, MdEmail, MdLocationOn, MdPhone } from "react-icons/md";
import YearNow from "./yearNow";
import SectionBackground from "./sectionBackground";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import Icon from "@/app/(ogrenci)/ogrenci/(utils)/components/icons/Icon";
import { contact, isFilled } from "../constants/landingContent";
import { footerColumns } from "../constants/routes";

type SocialLink = { label: string; href: string; icon: IconType };

const socialLinks = [
  { label: "Instagram", href: companyInfo.social?.instagram, icon: FaInstagram },
  { label: "YouTube", href: companyInfo.social?.youtube, icon: FaYoutube },
  { label: "LinkedIn", href: companyInfo.social?.linkedin, icon: FaLinkedinIn },
].filter((link): link is SocialLink => isFilled(link.href));

const legalLine = [
  companyInfo.legalName,
  companyInfo.taxOffice && companyInfo.taxNo
    ? `${companyInfo.taxOffice} V.D. ${companyInfo.taxNo}`
    : "",
  companyInfo.mersisNo ? `MERSİS: ${companyInfo.mersisNo}` : "",
]
  .filter(isFilled)
  .join(" · ");

const focusRing =
  "rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary-150";
const linkClass = `inline-block py-0.5 transition hover:text-white ${focusRing}`;
const contactIcon = "mt-0.5 h-4 w-4 flex-shrink-0 text-brand-secondary-150";

function ColumnHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary-150">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-secondary-300" />
      {children}
    </h2>
  );
}

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden border-t border-white/10 bg-brand-primary-200 text-brand-tertiary-50">
      <SectionBackground tone="dark" glow="left" grid={false} />

      {/* Phones: brand on top, then two pairs of columns. md: brand row + 4 columns. lg: 5 columns. */}
      <div className="landing-container mx-auto grid grid-cols-2 gap-x-6 gap-y-10 px-6 py-14 md:grid-cols-4 md:gap-x-8 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.3fr] lg:gap-x-10 lg:py-16">
        {/* Brand */}
        <div className="col-span-2 min-w-0 md:col-span-4 md:flex md:items-start md:justify-between md:gap-8 lg:col-span-1 lg:block">
          <div>
            <Link
              href="/"
              className={`inline-block text-xl font-bold text-white ${focusRing}`}
            >
              <Icon name="logo" logoText={companyInfo.logo} className="h-9 sm:h-10" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed sm:text-base">
              {companyInfo.name}, öğrenciler ve eğitmenler için geliştirilmiş
              modern hızlı okuma ve odaklanma eğitim platformudur.
            </p>
          </div>
          {socialLinks.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-3 md:mt-0 lg:mt-5">
              {socialLinks.map(({ label, href, icon: SocialIcon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-white ring-1 ring-white/15 transition hover:bg-brand-secondary-300 hover:ring-brand-secondary-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary-150"
                  >
                    <SocialIcon aria-hidden="true" className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Link columns */}
        {footerColumns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="min-w-0">
            <ColumnHeading>{column.title}</ColumnHeading>
            <ul className="mt-4 space-y-3 text-sm leading-snug sm:text-base">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href!} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {/* Contact */}
        <div className="min-w-0">
          <ColumnHeading>İletişim</ColumnHeading>
          <address className="mt-4 space-y-3 text-sm not-italic leading-snug">
            {contact.phone && (
              <p className="flex gap-2">
                <MdPhone aria-hidden="true" className={contactIcon} />
                <a href={contact.phoneHref} className={`transition hover:text-white ${focusRing}`}>
                  {contact.phone}
                </a>
              </p>
            )}
            {contact.whatsappHref && (
              <p className="flex gap-2">
                <FaWhatsapp aria-hidden="true" className={contactIcon} />
                <a
                  href={contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`transition hover:text-white ${focusRing}`}
                >
                  WhatsApp ile yazın
                </a>
              </p>
            )}
            {contact.email && (
              <p className="flex gap-2">
                <MdEmail aria-hidden="true" className={contactIcon} />
                <a
                  href={`mailto:${contact.email}`}
                  className={`min-w-0 transition [overflow-wrap:anywhere] hover:text-white ${focusRing}`}
                >
                  {contact.email}
                </a>
              </p>
            )}
            {isFilled(companyInfo.address) && (
              <p className="flex gap-2">
                <MdLocationOn aria-hidden="true" className={contactIcon} />
                {isFilled(companyInfo.mapUrl) ? (
                  <a
                    href={companyInfo.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`min-w-0 leading-relaxed transition [overflow-wrap:anywhere] hover:text-white ${focusRing}`}
                  >
                    {companyInfo.address}
                  </a>
                ) : (
                  <span className="min-w-0 leading-relaxed [overflow-wrap:anywhere]">
                    {companyInfo.address}
                  </span>
                )}
              </p>
            )}
            {isFilled(companyInfo.workingHours) && (
              <p className="flex gap-2">
                <MdAccessTime aria-hidden="true" className={contactIcon} />
                <span className="min-w-0">{companyInfo.workingHours}</span>
              </p>
            )}
          </address>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:flex-col">
            <Link href="/ogrenci-giris" className="btn btn-primary btn-sm w-full sm:w-auto">
              Öğrenci Giriş
            </Link>
            <Link href="/kurum-giris" className="btn btn-ghost btn-sm w-full sm:w-auto">
              Eğitmen Giriş
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10">
        <div className="landing-container mx-auto flex flex-col items-center gap-3 px-6 py-6 text-center text-sm md:flex-row md:justify-between md:text-left">
          <div>
            <span>
              © <YearNow /> {companyInfo.name}. Tüm hakları saklıdır.
            </span>
            {legalLine && (
              <p className="mt-1 text-xs text-brand-tertiary-100/80">{legalLine}</p>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            <Link href="/kurumsal/gizlilik-politikasi" className={`transition hover:text-white hover:underline ${focusRing}`}>
              Gizlilik Politikası
            </Link>
            <Link href="/kurumsal/kvkk-aydinlatma-metni" className={`transition hover:text-white hover:underline ${focusRing}`}>
              KVKK Aydınlatma Metni
            </Link>
            <Link href="/kurumsal/kullanim-sartlari" className={`transition hover:text-white hover:underline ${focusRing}`}>
              Kullanım Şartları
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
