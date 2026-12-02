"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Icon from "../icons/Icon";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import { useMenu } from "@/app/(ogrenci)/ogrenci/(utils)/providers/menuProvider";
import { MdLogout } from "react-icons/md";
import { signOut, useSession } from "next-auth/react";

interface MenuProps {
  onActiveMenu: (menuName: string | null) => void;
  pathname?: string;
}

const DRAWER_ID = "ogrenci-mobil-menu";

export default function Header({ onActiveMenu, pathname }: MenuProps) {
  const { menuItems } = useMenu();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const drawerRef = useRef<HTMLElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const isActive = useCallback(
    (link?: string | null) => !!link && !!pathname?.includes(link),
    [pathname],
  );

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const openMenu = () => {
    // Pre-expand the section the student is currently in.
    const current = menuItems.find((item) => isActive(item.link));
    setExpanded(current?.subMenu?.length ? current.name : null);
    setMenuOpen(true);
  };

  // Close the drawer whenever the route changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Scroll lock, Escape to close, close when growing to desktop width,
  // and focus handling between the hamburger and the drawer.
  useEffect(() => {
    const drawer = drawerRef.current;
    if (drawer) {
      if (menuOpen) drawer.removeAttribute("inert");
      else drawer.setAttribute("inert", "");
    }

    if (!menuOpen) {
      if (wasOpen.current) openButtonRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const onResize = (e: MediaQueryListEvent) => {
      if (e.matches) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  const userName = session?.user?.name || session?.user?.username;

  return (
    <>
      <header className="w-full sticky top-0 z-30 container bg-transparent text-white">
        <div className="w-full mx-auto flex items-center justify-between gap-4 px-4 h-14 lg:h-auto lg:px-0 lg:py-4">
          <Link
            href="/ogrenci"
            aria-label="Ana sayfa"
            className="flex shrink-0 items-center"
          >
            <Icon
              name="logo"
              logoText={companyInfo.logo}
              className="h-7 sm:h-10"
            />
          </Link>

          {/* Desktop Menu */}
          <nav
            aria-label="Ana menü"
            className="hidden lg:flex items-center gap-1"
          >
            {menuItems.map((item) => {
              const active = isActive(item.link);
              return (
                <Link
                  key={item.name}
                  href={item.link || "#"}
                  aria-current={active ? "page" : undefined}
                  onClick={() => item.subMenu && onActiveMenu(item.name)}
                  className={`group relative flex flex-col items-center gap-0.5 whitespace-nowrap rounded-xl px-3 py-2 font-oswald text-lg font-normal transition-colors after:absolute after:bottom-1 after:left-1/2 after:h-0.5 after:-translate-x-1/2 after:rounded-full after:bg-brand-secondary-300 after:transition-all ${
                    active
                      ? "bg-white/15 text-white after:w-1/2"
                      : "text-white/85 hover:bg-white/10 hover:text-white after:w-0"
                  }`}
                >
                  {item.icon ? (
                    <Icon
                      name={`${item.icon as "menu"}`}
                      className="w-6 h-6 transition-transform group-hover:scale-110"
                      fill="white"
                    />
                  ) : null}
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Hamburger */}
          <button
            ref={openButtonRef}
            type="button"
            className="lg:hidden -mr-2 flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            onClick={openMenu}
            aria-label="Menüyü aç"
            aria-expanded={menuOpen}
            aria-controls={DRAWER_ID}
          >
            <Icon name="menu" className="w-6 h-6 text-white" />
          </button>
        </div>
      </header>

      {/* Mobile drawer — rendered outside the sticky header so it isn't
          trapped in the header's stacking context. */}
      <div
        aria-hidden="true"
        onClick={closeMenu}
        className={`lg:hidden fixed inset-0 z-[60] bg-black/50 backdrop-blur-[1px] transition-opacity duration-300 ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        ref={drawerRef}
        id={DRAWER_ID}
        role="dialog"
        aria-modal="true"
        aria-label="Menü"
        aria-hidden={!menuOpen}
        className={`lg:hidden fixed inset-y-0 right-0 z-[70] flex w-[85%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Drawer top bar */}
        <div className="flex h-14 shrink-0 items-center justify-between bg-brand-primary-200 bg-square-grid px-4 text-white">
          <Link href="/ogrenci" aria-label="Ana sayfa" onClick={closeMenu}>
            <Icon name="logo" logoText={companyInfo.logo} className="h-7" />
          </Link>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeMenu}
            aria-label="Menüyü kapat"
            className="-mr-2 flex h-10 w-10 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <Icon name="close" className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Student */}
        {userName ? (
          <div className="flex items-center gap-3 border-b border-brand-tertiary-100 bg-brand-tertiary-10 px-4 py-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-primary-100 font-oswald text-lg uppercase text-white">
              {userName.charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="text-xs text-slate-500">Hoş geldin</p>
              <p className="truncate font-semibold text-brand-primary-200">
                {userName}
              </p>
            </div>
          </div>
        ) : null}

        {/* Menu items */}
        <nav aria-label="Mobil menü" className="flex-1 overflow-y-auto p-3">
          <ul className="space-y-1">
            {menuItems?.map((item) => {
              const active = isActive(item.link);
              const hasSub = !!item.subMenu?.length;
              const open = expanded === item.name;

              const rowClass = `relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-oswald text-lg transition-colors ${
                active
                  ? "bg-brand-tertiary-50 text-brand-primary-200 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-full before:bg-brand-secondary-300"
                  : "text-slate-700 hover:bg-brand-tertiary-10"
              }`;

              const content = (
                <>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      active ? "bg-brand-primary-100" : "bg-brand-tertiary-50"
                    }`}
                  >
                    {item.icon ? (
                      <Icon
                        name={`${item.icon as "menu"}`}
                        className="w-5 h-5"
                        fill={active ? "white" : "#1D4E89"}
                      />
                    ) : null}
                  </span>
                  <span className="flex-1">{item.name}</span>
                </>
              );

              return (
                <li key={item.name}>
                  {hasSub ? (
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setExpanded(open ? null : item.name)}
                      className={rowClass}
                    >
                      {content}
                      <Icon
                        name="chevron-down"
                        className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  ) : (
                    <Link
                      href={item.link || "#"}
                      onClick={closeMenu}
                      aria-current={active ? "page" : undefined}
                      className={rowClass}
                    >
                      {content}
                    </Link>
                  )}

                  {/* Submenu */}
                  {hasSub && (
                    <div
                      className={`grid transition-[grid-template-rows] duration-300 ${
                        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <ul className="ml-[30px] space-y-0.5 overflow-hidden border-l border-brand-tertiary-100 pl-3">
                        {item.subMenu.map((sub, i) => {
                          const subActive = pathname === sub.link;
                          return (
                            <li
                              key={sub.name}
                              className={`${i === 0 ? "pt-1" : ""} ${
                                i === item.subMenu.length - 1 ? "pb-2" : ""
                              }`}
                            >
                              <Link
                                href={sub.link}
                                onClick={closeMenu}
                                tabIndex={open ? undefined : -1}
                                aria-current={subActive ? "page" : undefined}
                                className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                                  subActive
                                    ? "bg-brand-primary-100 font-semibold text-white"
                                    : "text-slate-600 hover:bg-brand-tertiary-10 hover:text-brand-primary-100"
                                }`}
                              >
                                {sub.name}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div className="shrink-0 border-t border-brand-tertiary-100 p-3">
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/ogrenci-giris" })}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand-tertiary-100 px-4 py-2.5 font-semibold text-brand-primary-200 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <MdLogout className="w-5 h-5" />
            Çıkış Yap
          </button>
        </div>
      </aside>
    </>
  );
}
