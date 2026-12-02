"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Session } from "next-auth";
import { AdminRouteTypes } from "../../lib/dataModel";
import SideBar from "../sideBar/sideBar";
import NavBar from "../navBar/navBar";
import Breadcrumb from "../breadcrumb/breadcrumb";
import { SIDEBAR_COOKIE } from "../../constants/constant";

/**
 * Admin shell: navy sidebar, sticky white navbar and the page. Layout is
 * pure CSS breakpoints, so the server HTML already matches the screen:
 * below `lg` the sidebar is an off-canvas drawer (closed by default), from
 * `lg` it's pinned, either full width or collapsed to an icon rail. The rail
 * choice is kept in a cookie the layout reads, so a reload doesn't flash.
 */
export default function Navigation({
  children,
  routes,
  userData,
  credit,
  defaultCollapsed = false,
}: {
  children: React.ReactNode;
  routes: AdminRouteTypes;
  userData?: Session["user"];
  credit?: number | null;
  defaultCollapsed?: boolean;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next ? "rail" : "open"}; path=/admin; max-age=31536000; samesite=lax`;
  };

  // Close the drawer whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // While the drawer is open: scroll lock, Escape closes, growing to desktop
  // closes it. Focus goes back to the menu button when it closes.
  useEffect(() => {
    if (!mobileOpen) {
      if (wasOpen.current) menuButtonRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMobile();
    const mq = window.matchMedia("(min-width: 1024px)");
    const onResize = (e: MediaQueryListEvent) => e.matches && closeMobile();
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onResize);
    };
  }, [mobileOpen, closeMobile]);

  return (
    <div className="relative min-h-screen bg-gray-100">
      <SideBar
        routes={routes}
        pathname={pathname}
        role={userData?.role}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={closeMobile}
      />

      {/* Drawer backdrop (mobile only) */}
      <div
        aria-hidden="true"
        onClick={closeMobile}
        className={`fixed inset-0 z-30 bg-brand-primary-200/50 backdrop-blur-[1px] transition-opacity duration-300 lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        className={`flex min-h-screen min-w-0 flex-col transition-[padding] duration-300 ease-in-out ${
          collapsed ? "lg:pl-[72px]" : "lg:pl-64"
        }`}
      >
        <NavBar
          userData={userData}
          credit={credit}
          mobileOpen={mobileOpen}
          onOpenMobile={() => setMobileOpen(true)}
          collapsed={collapsed}
          onToggleCollapsed={toggleCollapsed}
          menuButtonRef={menuButtonRef}
        />
        <main className="min-w-0 flex-1 p-4 sm:p-6">
          <Breadcrumb pathname={pathname} />
          {children}
        </main>
      </div>
    </div>
  );
}
