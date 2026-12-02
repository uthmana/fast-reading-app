"use client";

import Link from "next/link";
import { useMenu } from "@/app/(ogrenci)/ogrenci/(utils)/providers/menuProvider";
import Icon, { categoryIcon } from "../icons/Icon";

// Exercise category overview pages already list their exercises as cards.
const HIDDEN_ON = [
  "/ogrenci/goz-egzersizleri",
  "/ogrenci/beyin-egzersizleri",
  "/ogrenci/kelime-egzersizleri",
  "/ogrenci/metin-egzersizleri",
];

export default function Sidebar({
  activeMenu,
  pathname,
}: {
  activeMenu: string | null;
  pathname: string;
}) {
  const { menuItems } = useMenu();
  let selected = menuItems.find((m) => m.name === activeMenu);
  if (!activeMenu) {
    selected = menuItems.find((menu) => menu.link === pathname);
    if (!selected) {
      selected = menuItems.find((menu) =>
        menu.subMenu?.find((sub) => sub.link.includes(pathname)),
      );
    }
  }

  if (
    !selected ||
    pathname === "/ogrenci" ||
    pathname.includes("/ogrenci/dersler") ||
    HIDDEN_ON.includes(pathname)
  ) {
    return null;
  }

  // The sub menu entry pointing at the category itself becomes the header link.
  const items = selected.subMenu.filter((item) => item.link !== selected.link);
  const isOverview = pathname === selected.link;

  return (
    <aside className="hidden w-64 shrink-0 pl-4 lg:block">
      <nav
        aria-label={`${selected.name} menüsü`}
        className="sticky top-4 overflow-hidden rounded-xl border border-brand-tertiary-100 bg-white shadow-sm"
      >
        <Link
          href={selected.link}
          aria-current={isOverview ? "page" : undefined}
          className="group flex items-center gap-3 bg-gradient-to-br from-brand-primary-200 to-brand-primary-100 px-4 py-3 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/20"
          >
            <Icon
              name={categoryIcon(selected.icon)}
              className="h-5 w-5"
              fill="white"
            />
          </span>
          <span className="min-w-0">
            <span className="block break-words font-oswald text-lg leading-tight">
              {selected.name}
            </span>
            <span className="text-xs text-white/70 group-hover:text-white">
              Tümünü gör
            </span>
          </span>
        </Link>

        {items.length > 0 && (
          <ol className="flex flex-col gap-1 p-2">
            {items.map((item, idx) => {
              const active = pathname === item.link;
              return (
                <li key={item.id}>
                  <Link
                    href={item.link}
                    aria-current={active ? "page" : undefined}
                    className={`group flex items-center gap-3 rounded-lg px-2 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 ${
                      active
                        ? "bg-brand-primary-100 text-white shadow-sm"
                        : "text-brand-primary-200 hover:bg-brand-tertiary-50"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-oswald text-sm transition ${
                        active
                          ? "bg-white/15 text-white"
                          : "bg-brand-tertiary-50 text-brand-primary-100 group-hover:bg-brand-primary-100 group-hover:text-white"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="min-w-0 flex-1 break-words leading-snug">
                      {item.name}
                    </span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full bg-brand-secondary-300"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </nav>
    </aside>
  );
}
