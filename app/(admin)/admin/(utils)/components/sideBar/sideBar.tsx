"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { MdLogout, MdOpenInNew } from "react-icons/md";
import { canViewPage } from "../../authHandler/authPermissions";
import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import Icon from "../icons/Icon";

interface Route {
  path?: string;
  name: string;
  icon?: React.ReactNode;
  children?: { name: string; path: string }[];
}

const normalize = (p: string) => (p === "/" ? "/" : p.replace(/\/+$/, ""));

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60";

const iconTile =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15 [&_svg]:h-5 [&_svg]:w-5";

const activeBar =
  "before:absolute before:bottom-2 before:left-0 before:top-2 before:w-1 before:rounded-full before:bg-brand-secondary-300";

/**
 * Navy admin sidebar. Below `lg` it's an off-canvas drawer; from `lg` it's
 * pinned, full width or (`collapsed`) an icon rail where groups open a
 * flyout on hover/focus. Items the role can't view are hidden.
 */
export default function SideBar({
  routes,
  pathname = "/",
  role,
  collapsed,
  mobileOpen,
  onClose,
}: {
  routes: Route[];
  pathname: string;
  /** From the server session, so the menu is in the first paint. */
  role?: string;
  collapsed: boolean;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const canViewMenu = (path?: string) => canViewPage(role, path);
  const cur = normalize(pathname);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  // Groups the user opened/closed by hand; otherwise the active group is open.
  const [manualOpen, setManualOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (mobileOpen) closeButtonRef.current?.focus();
  }, [mobileOpen]);

  const isMatch = (path?: string) => {
    if (!path) return false;
    const p = normalize(path);
    // The dashboard is a prefix of every route, so only match it exactly.
    return cur === p || (p !== "/admin" && cur.startsWith(p + "/"));
  };

  // Visible items with their active state. A group is active through its
  // children only, so a group whose own path equals a child's path (e.g.
  // "Kurs Yönetimi" → /admin/classes) doesn't double-highlight.
  const items = routes
    .map((route) => {
      const children = (route.children ?? []).filter((c) =>
        canViewMenu(c.path),
      );
      const isGroup = Boolean(route.children?.length);
      const visible = isGroup
        ? children.length > 0
        : canViewMenu(route.path);
      const active = isGroup
        ? children.some((c) => isMatch(c.path))
        : isMatch(route.path);
      return { ...route, children, isGroup, visible, active };
    })
    .filter((route) => route.visible);

  const homeHref = items[0]?.isGroup
    ? items[0].children[0]?.path
    : items[0]?.path;

  const labelClass = collapsed ? "lg:sr-only" : "";
  const rowLayout = `group relative flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-sm font-semibold transition ${focusRing} ${
    collapsed ? "lg:justify-center lg:px-0" : ""
  }`;
  const rowState = (active: boolean) =>
    active
      ? `bg-white/15 text-white ${activeBar}`
      : "text-white/80 hover:bg-white/10 hover:text-white";

  return (
    <aside
      id="admin-sidebar"
      className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-primary-200 text-white shadow-xl transition-[transform,visibility,width] duration-300 ease-in-out lg:visible lg:translate-x-0 lg:shadow-none ${
        mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full"
      } ${collapsed ? "lg:w-[72px]" : "lg:w-64"}`}
    >
      {/* Logo */}
      <div
        className={`flex h-16 shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 ${
          collapsed ? "lg:justify-center lg:px-0" : ""
        }`}
      >
        <Link
          href={homeHref || "/admin"}
          aria-label="Yönetim paneli"
          className={`flex items-center rounded-lg ${focusRing}`}
        >
          <Icon
            name="logo"
            logoText={companyInfo.logo}
            aria-hidden="true"
            className={`h-8 ${collapsed ? "lg:hidden" : ""}`}
          />
          {collapsed ? (
            <Icon
              name="logo-without-text"
              aria-hidden="true"
              className="hidden h-8 w-10 lg:block"
            />
          ) : null}
        </Link>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Menüyü kapat"
          className={`-mr-2 flex h-10 w-10 items-center justify-center rounded-lg transition hover:bg-white/10 lg:hidden ${focusRing}`}
        >
          <Icon name="close" className="h-6 w-6" />
        </button>
      </div>

      {/* Menu */}
      <nav
        aria-label="Yönetim menüsü"
        className={`flex-1 p-3 ${
          collapsed ? "overflow-y-auto lg:overflow-visible" : "overflow-y-auto"
        }`}
      >
        <ul className="space-y-1">
          {items.map((route) => {
            const open = manualOpen[route.name] ?? route.active;
            const icon = (
              <span aria-hidden="true" className={iconTile}>
                {route.icon}
              </span>
            );

            if (!route.isGroup) {
              return (
                <li key={route.name}>
                  <Link
                    href={route.path!}
                    title={collapsed ? route.name : undefined}
                    aria-current={route.active ? "page" : undefined}
                    className={`${rowLayout} ${rowState(route.active)}`}
                  >
                    {icon}
                    <span className={`min-w-0 flex-1 truncate ${labelClass}`}>
                      {route.name}
                    </span>
                  </Link>
                </li>
              );
            }

            return (
              <li key={route.name} className="group/item relative">
                {/* Rail: the group icon links to its page; children open in
                    a flyout. */}
                {collapsed ? (
                  <Link
                    href={route.path || route.children[0].path}
                    title={route.name}
                    className={`${rowLayout} ${rowState(route.active)} hidden lg:flex`}
                  >
                    {icon}
                    <span className="sr-only">{route.name}</span>
                  </Link>
                ) : null}

                {/* Expanded / drawer: the row toggles the group. */}
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() =>
                    setManualOpen((prev) => ({ ...prev, [route.name]: !open }))
                  }
                  className={`${rowLayout} ${rowState(route.active)} ${
                    collapsed ? "lg:hidden" : ""
                  }`}
                >
                  {icon}
                  <span className="min-w-0 flex-1 truncate text-left">
                    {route.name}
                  </span>
                  <Icon
                    name="chevron-down"
                    fill="none"
                    className={`h-3 w-3 shrink-0 text-white/60 transition-transform duration-300 ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-[grid-template-rows] duration-300 ${
                    open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  } ${collapsed ? "lg:hidden" : ""}`}
                >
                  <ul className="ml-[26px] min-h-0 space-y-0.5 overflow-hidden border-l border-white/15 pl-3">
                    {route.children.map((sub, i) => {
                      const subActive = isMatch(sub.path);
                      return (
                        <li
                          key={sub.path}
                          className={`${i === 0 ? "pt-1" : ""} ${
                            i === route.children.length - 1 ? "pb-1" : ""
                          }`}
                        >
                          <Link
                            href={sub.path}
                            tabIndex={open ? undefined : -1}
                            aria-current={subActive ? "page" : undefined}
                            className={`block truncate rounded-md px-3 py-1.5 text-sm transition ${focusRing} ${
                              subActive
                                ? "bg-white font-semibold text-brand-primary-200"
                                : "text-white/70 hover:bg-white/10 hover:text-white"
                            }`}
                          >
                            {sub.name}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Rail flyout. Padding (not margin) bridges the gap so the
                    hover isn't lost on the way to it. */}
                {collapsed ? (
                  <div className="invisible absolute left-full top-0 z-50 hidden pl-2 opacity-0 transition-opacity group-focus-within/item:visible group-focus-within/item:opacity-100 group-hover/item:visible group-hover/item:opacity-100 lg:block">
                    <div className="min-w-48 rounded-xl border border-brand-tertiary-100 bg-white p-2 text-sm shadow-lg">
                      <p className="px-3 pb-1 pt-1.5 font-oswald text-base text-brand-primary-200">
                        {route.name}
                      </p>
                      <ul className="space-y-0.5">
                        {route.children.map((sub) => {
                          const subActive = isMatch(sub.path);
                          return (
                            <li key={sub.path}>
                              <Link
                                href={sub.path}
                                aria-current={subActive ? "page" : undefined}
                                className={`block whitespace-nowrap rounded-lg px-3 py-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 ${
                                  subActive
                                    ? "bg-brand-primary-100 font-semibold text-white"
                                    : "text-gray-700 hover:bg-brand-tertiary-10 hover:text-brand-primary-100"
                                }`}
                              >
                                {sub.name}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="shrink-0 space-y-1 border-t border-white/10 p-3">
        <Link
          href="/ogrenci"
          target="_blank"
          title={collapsed ? "Öğrenci platformu" : undefined}
          className={`${rowLayout} text-white/80 hover:bg-white/10 hover:text-white`}
        >
          <span aria-hidden="true" className={iconTile}>
            <MdOpenInNew />
          </span>
          <span className={`min-w-0 flex-1 truncate ${labelClass}`}>
            Öğrenci platformu
          </span>
          <span className="sr-only">(yeni sekmede açılır)</span>
        </Link>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/kurum-giris" })}
          title={collapsed ? "Çıkış Yap" : undefined}
          className={`${rowLayout} text-white/80 hover:bg-red-500/15 hover:text-red-100`}
        >
          <span aria-hidden="true" className={iconTile}>
            <MdLogout />
          </span>
          <span className={`min-w-0 flex-1 truncate text-left ${labelClass}`}>
            Çıkış Yap
          </span>
        </button>
      </div>
    </aside>
  );
}
