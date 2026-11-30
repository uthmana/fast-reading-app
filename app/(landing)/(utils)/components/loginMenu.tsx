"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";

const items = [
  {
    href: "/ogrenci-giris",
    label: "Öğrenci Giriş",
    desc: "Derslerine ve egzersizlerine devam et",
    icon: (
      <path d="M12 3 2 8l10 5 10-5-10-5Zm-6 7.5V15c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5" />
    ),
  },
  {
    href: "/kurum-giris",
    label: "Eğitmen / Kurum Giriş",
    desc: "Öğrencileri ve raporları yönet",
    icon: (
      <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 10h.01M15 10h.01" />
    ),
  },
];

/** Desktop "Giriş" dropdown holding the student and teacher login links. */
export default function LoginMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  // Hover support (mouse only), like the other header dropdowns.
  const closeTimer = useRef<number>();
  const openedByHover = useRef(false);

  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const onPointerEnter = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    cancelClose();
    if (!open) openedByHover.current = true;
    setOpen(true);
  };
  const onPointerLeave = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    // Short delay so crossing the gap between button and menu doesn't close it.
    closeTimer.current = window.setTimeout(() => {
      openedByHover.current = false;
      setOpen(false);
    }, 150);
  };

  useEffect(() => cancelClose, []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const focusItem = (direction: 1 | -1) => {
    const links = Array.from(
      rootRef.current?.querySelectorAll<HTMLAnchorElement>("[role=menuitem]") ?? [],
    );
    if (links.length === 0) return;
    const current = links.indexOf(document.activeElement as HTMLAnchorElement);
    const next = (current + direction + links.length) % links.length;
    links[next].focus();
  };

  return (
    <div
      ref={rootRef}
      className="relative"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          if (!open) setOpen(true);
          requestAnimationFrame(() => focusItem(1));
        } else if (event.key === "ArrowUp" && open) {
          event.preventDefault();
          focusItem(-1);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => {
          // A click right after hover-opening shouldn't immediately close it.
          if (openedByHover.current) {
            openedByHover.current = false;
            setOpen(true);
            return;
          }
          setOpen((value) => !value);
        }}
        className="btn btn-ghost btn-sm gap-1.5 hover:translate-y-0"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" />
        </svg>
        Giriş
        <svg aria-hidden="true" viewBox="0 0 20 20" className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} fill="currentColor">
          <path fillRule="evenodd" d="M5.2 7.2a1 1 0 0 1 1.4 0L10 10.6l3.4-3.4a1 1 0 1 1 1.4 1.4l-4.1 4.1a1 1 0 0 1-1.4 0L5.2 8.6a1 1 0 0 1 0-1.4Z" clipRule="evenodd" />
        </svg>
      </button>

      <div
        id={menuId}
        role="menu"
        aria-label="Giriş seçenekleri"
        className={`absolute right-0 top-full z-50 mt-2 w-72 origin-top-right rounded-2xl bg-white p-2 text-brand-primary-200 shadow-[0_20px_50px_-15px_rgba(11,37,69,0.45)] ring-1 ring-brand-primary-100/10 transition duration-150 ${
          open
            ? "visible scale-100 opacity-100"
            : "invisible pointer-events-none scale-95 opacity-0"
        }`}
      >
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            role="menuitem"
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
            className="group flex items-start gap-3 rounded-xl p-3 transition hover:bg-brand-tertiary-10 focus:bg-brand-tertiary-10 focus:outline-none"
          >
            <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-brand-tertiary-50 text-brand-primary-100 transition group-hover:bg-brand-primary-100 group-hover:text-white group-focus:bg-brand-primary-100 group-focus:text-white">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {item.icon}
              </svg>
            </span>
            <span>
              <span className="block font-semibold">{item.label}</span>
              <span className="block text-sm text-gray-500">{item.desc}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
