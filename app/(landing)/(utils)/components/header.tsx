"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import NavLinks from "./navLinks";
import ButtonIcon from "./buttonIcon";
import LoginMenu from "./loginMenu";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import Icon from "@/app/(ogrenci)/ogrenci/(utils)/components/icons/Icon";
import { contact } from "../constants/landingContent";

export default function Header() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);

  // Move focus into the menu when it opens and back to the hamburger when it closes.
  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus();
    } else if (wasOpen.current) {
      openButtonRef.current?.focus();
    }
    wasOpen.current = open;
  }, [open]);

  // Escape closes; Tab stays inside the open menu.
  const onMenuKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key !== "Tab" || !menuRef.current) return;
    const focusable = Array.from(
      menuRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
    ).filter((el) => el.offsetParent !== null);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <>
      {/* Header */}
      <header className="sticky top-0 font-roboto z-50 bg-brand-primary-150 text-white">
        <div className="mx-auto landing-container p-3 sm:px-6 sm:py-4 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" aria-label={`${companyInfo.name} ana sayfa`} className="text-xl font-bold">
            <Icon
              name="logo"
              logoText={companyInfo.logo}
              className="h-7 sm:h-10"
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-4">
            <NavLinks />
            <div className="flex ml-3 items-center gap-3">
              <LoginMenu />

              <Link
                href="/basvur"
                className="btn btn-primary btn-sm"
              >
                Hemen Başvur
                <ButtonIcon />
              </Link>
            </div>
          </nav>

          {/* Mobile Hamburger */}
          <button
            ref={openButtonRef}
            type="button"
            onClick={() => setOpen(true)}
            className="lg:hidden inline-flex items-center justify-center rounded-md p-2 hover:bg-white/10"
            aria-label="Menüyü aç"
            aria-expanded={open}
            aria-controls={menuId}
          >
            <svg
              aria-hidden="true"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Overlay */}
      {open && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Slide-in Mobile Menu */}
      {/* `invisible` when closed keeps the links out of the tab order and
          away from screen readers; visibility flips after the slide-out. */}
      <aside
        ref={menuRef}
        id={menuId}
        role="dialog"
        aria-modal="true"
        aria-label="Menü"
        onKeyDown={onMenuKeyDown}
        className={`fixed top-0 right-0 z-50 h-full w-80 max-w-full overflow-y-auto bg-brand-primary-200 text-white transform transition-[transform,visibility] duration-300 ${
          open ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <span className="text-lg font-bold" aria-hidden="true">Menü</span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Menüyü kapat"
            className="p-2 hover:bg-white/10 rounded-md"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <nav className="px-6 py-6 space-y-6">
          <NavLinks mobile onClick={() => setOpen(false)} />

          <div className="pt-6  space-y-3 border-t border-white/10">
            <Link
              href="/basvur"
              onClick={() => setOpen(false)}
              className="btn btn-primary w-full"
            >
              Hemen Başvur
            </Link>

            <Link
              href="/ogrenci-giris"
              onClick={() => setOpen(false)}
              className="btn btn-ghost w-full"
            >
              Öğrenci Giriş
            </Link>

            <Link
              href="/kurum-giris"
              onClick={() => setOpen(false)}
              className="btn btn-ghost w-full"
            >
              Eğitmen Giriş
            </Link>
          </div>

          {(contact.phone || contact.whatsappHref) && (
            <div className="space-y-2 border-t border-white/10 pt-6 text-sm">
              {contact.phone && (
                <a href={contact.phoneHref} className="block hover:text-brand-secondary-150">
                  Telefon: {contact.phone}
                </a>
              )}
              {contact.whatsappHref && (
                <a
                  href={contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block hover:text-brand-secondary-150"
                >
                  WhatsApp ile yazın
                </a>
              )}
            </div>
          )}
        </nav>
      </aside>
    </>
  );
}
