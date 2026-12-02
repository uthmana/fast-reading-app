"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { Session } from "next-auth";
import { MdLogout, MdOpenInNew } from "react-icons/md";
import Icon from "../icons/Icon";
import { initials } from "../../helpers/initials";
import { roleMapped } from "../../constants/constant";

const item =
  "flex w-full items-center gap-2 px-4 py-2 text-left transition focus-visible:bg-brand-tertiary-10 focus-visible:outline-none";

/**
 * Navbar profile button (initials avatar, name, role) with a disclosure
 * card: student platform link and sign out. Escape and outside clicks close
 * it; Escape returns focus to the button.
 */
export default function Profile({ user }: { user?: Session["user"] }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const name = user?.name || user?.username || "";
  const role = user?.role ? roleMapped[user.role] : "";

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`Hesap: ${name}`}
        className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-1 transition hover:bg-brand-tertiary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 sm:pl-2"
      >
        <span aria-hidden="true" className="hidden min-w-0 text-right sm:block">
          <span className="block max-w-[10rem] truncate text-sm font-semibold text-brand-primary-200">
            {name}
          </span>
          {role ? (
            <span className="block text-xs text-gray-500">{role}</span>
          ) : null}
        </span>
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-primary-100 text-xs font-semibold text-white"
        >
          {initials(name)}
        </span>
        <Icon
          name="chevron-down"
          fill="none"
          aria-hidden="true"
          className={`hidden h-3 w-3 text-gray-400 transition-transform sm:block ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open ? (
        <div
          id={panelId}
          className="absolute right-0 top-full z-30 mt-2 w-64 overflow-hidden rounded-xl border border-brand-tertiary-100 bg-white text-sm shadow-lg"
        >
          <div className="flex items-center gap-3 border-b border-brand-tertiary-100 bg-brand-tertiary-10 px-4 py-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-primary-100 text-sm font-semibold text-white"
            >
              {initials(name)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold text-brand-primary-200">
                {name}
              </p>
              <p className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
                {role ? (
                  <span className="rounded-full bg-brand-tertiary-50 px-2 py-0.5 font-semibold text-brand-primary-100">
                    {role}
                  </span>
                ) : null}
                {user?.username ? (
                  <span className="truncate">{user.username}</span>
                ) : null}
              </p>
            </div>
          </div>
          <ul className="py-1">
            <li>
              <Link
                href="/ogrenci"
                target="_blank"
                onClick={() => setOpen(false)}
                className={`${item} text-gray-700 hover:bg-brand-tertiary-10 hover:text-brand-primary-100`}
              >
                <MdOpenInNew className="h-5 w-5" aria-hidden="true" />
                Öğrenci platformu
                <span className="sr-only">(yeni sekmede açılır)</span>
              </Link>
            </li>
            <li className="mt-1 border-t border-brand-tertiary-50 pt-1">
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/kurum-giris" })}
                className={`${item} text-red-600 hover:bg-red-50`}
              >
                <MdLogout className="h-5 w-5" aria-hidden="true" />
                Çıkış Yap
              </button>
            </li>
          </ul>
        </div>
      ) : null}
    </div>
  );
}
