"use client";

import { RefObject } from "react";
import { MdCreditScore } from "react-icons/md";
import { Session } from "next-auth";
import Profile from "../profile/profile";
import Icon from "../icons/Icon";

const iconButton =
  "-ml-2 h-10 w-10 items-center justify-center rounded-lg text-brand-primary-200 transition hover:bg-brand-tertiary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50";

/**
 * Sticky white admin navbar: the menu button (opens the drawer on mobile,
 * toggles the icon rail on desktop), the subscriber's credit and the
 * profile menu.
 */
export default function NavBar({
  userData,
  credit,
  mobileOpen,
  onOpenMobile,
  collapsed,
  onToggleCollapsed,
  menuButtonRef,
}: {
  userData?: Session["user"];
  /** Subscriber credit; null for ADMIN or when unknown. */
  credit?: number | null;
  mobileOpen: boolean;
  onOpenMobile: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  menuButtonRef: RefObject<HTMLButtonElement>;
}) {
  const showCredit = credit != null && userData?.role !== "ADMIN";
  const noCredit = !credit;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-brand-tertiary-100 bg-white/90 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onOpenMobile}
          aria-label="Menüyü aç"
          aria-expanded={mobileOpen}
          aria-controls="admin-sidebar"
          className={`${iconButton} flex lg:hidden`}
        >
          <Icon name="menu" className="h-6 w-6" />
        </button>
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "Menüyü genişlet" : "Menüyü daralt"}
          aria-expanded={!collapsed}
          aria-controls="admin-sidebar"
          className={`${iconButton} hidden lg:flex`}
        >
          <Icon name="menu" className="h-6 w-6" />
        </button>
      </div>

      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {showCredit ? (
          <span
            title={
              noCredit
                ? "Krediniz bitti, yeni öğrenci eklenemez."
                : "Kalan kredi"
            }
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm ring-1 ${
              noCredit
                ? "bg-red-50 text-red-600 ring-red-200"
                : "bg-brand-secondary-50 text-brand-secondary-200 ring-brand-secondary-100"
            }`}
          >
            <MdCreditScore className="h-4 w-4" aria-hidden="true" />
            <span>
              <b className="tabular-nums">{credit || 0}</b> Kredi
            </span>
          </span>
        ) : null}
        <Profile user={userData} />
      </div>
    </header>
  );
}
