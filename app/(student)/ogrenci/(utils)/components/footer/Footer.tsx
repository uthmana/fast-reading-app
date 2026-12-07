"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { MdAccessTime, MdEmail, MdLogout, MdPhone } from "react-icons/md";
import Icon from "../icons/Icon";
import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import {
  contact,
  isFilled,
} from "@/app/(landing)/(utils)/constants/landingContent";

// Public pages that exist under (landing)/kurumsal. They open in a new tab so
// the student doesn't lose their place in an exercise.
const legalLinks = [
  { href: "/kurumsal/gizlilik-politikasi", label: "Gizlilik Politikası" },
  { href: "/kurumsal/kullanim-sartlari", label: "Kullanım Şartları" },
  { href: "/kurumsal/iletisim", label: "İletişim" },
];

const linkClass =
  "rounded transition-colors hover:text-brand-primary-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-10 w-full border-t border-brand-tertiary-100 px-4 py-3 text-sm text-slate-500 lg:px-0">
      <div className="flex flex-col items-center gap-3 md:flex-row md:justify-between">
        <Link
          href="/ogrenci"
          aria-label={`${companyInfo.name} ana sayfa`}
          className={`flex shrink-0 text-brand-primary-200 ${linkClass}`}
        >
          <Icon name="logo" logoText={companyInfo.logo} className="h-8" />
        </Link>

        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:ml-auto">
          {contact.email ? (
            <li>
              <a
                href={`mailto:${contact.email}`}
                className={`flex items-center gap-1.5 ${linkClass}`}
              >
                <MdEmail
                  aria-hidden
                  className="h-4 w-4 text-brand-primary-100"
                />
                {contact.email}
              </a>
            </li>
          ) : null}
          {/* Shown even while it is a placeholder; the real number goes in
              companyInfo.phone. */}
          {companyInfo.phone ? (
            <li>
              <a
                href={`tel:${companyInfo.phone.replace(/\s/g, "")}`}
                className={`flex items-center gap-1.5 ${linkClass}`}
              >
                <MdPhone
                  aria-hidden
                  className="h-4 w-4 text-brand-primary-100"
                />
                {companyInfo.phone}
              </a>
            </li>
          ) : null}
          {isFilled(companyInfo.workingHours) ? (
            <li className="flex items-center gap-1.5">
              <MdAccessTime
                aria-hidden
                className="h-4 w-4 text-brand-primary-100"
              />
              {companyInfo.workingHours}
            </li>
          ) : null}
        </ul>

        {/* Desktop logout; on mobile it lives in the header drawer. */}
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/ogrenci-giris" })}
          className="hidden lg:flex items-center gap-2 rounded-xl border border-brand-tertiary-100 px-4 py-2 font-semibold text-brand-primary-200 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
        >
          <MdLogout aria-hidden className="h-4 w-4" />
          Çıkış Yap
        </button>
      </div>

      <div className="mt-4 flex flex-col items-center gap-2 border-t border-dashed border-brand-tertiary-100 pt-4 text-xs md:flex-row md:justify-between">
        <p>
          © {year} {companyInfo.name}. Tüm hakları saklıdır.
        </p>
        <nav aria-label="Yasal bağlantılar">
          <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
