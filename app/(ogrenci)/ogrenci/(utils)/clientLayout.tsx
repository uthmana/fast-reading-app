"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { playlists } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import { MenuPropsTypes } from "@/app/(ogrenci)/ogrenci/(utils)/types/menu";
import { MenuProvider } from "@/app/(ogrenci)/ogrenci/(utils)/providers/menuProvider";
import AudioPlayer from "./components/audioPlayer/audioPlayer";
import Sidebar from "@/app/(ogrenci)/ogrenci/(utils)/components/sideBar/sideBar";
import Breadcrumb from "@/app/(ogrenci)/ogrenci/(utils)/components/breadcrumb/breadcrumb";
import Footer from "@/app/(ogrenci)/ogrenci/(utils)/components/footer/Footer";
import Header from "@/app/(ogrenci)/ogrenci/(utils)/components/header/Header";

interface ClientLayoutProps {
  children: React.ReactNode;
}

export default function ClientLayout({
  children,
  menuItems,
}: ClientLayoutProps & { menuItems: MenuPropsTypes[] }) {
  const pathname = usePathname();

  // Derived during render (not in an effect) so the server HTML and the first
  // client paint already have the right breadcrumb and active menu; computing
  // them after mount made the breadcrumb bar appear/disappear and shift the page.
  const menuItem = useMemo(() => {
    const firstSegment = pathname?.split("/")[2] || "";
    return menuItems.find((item) => item.link === `/ogrenci/${firstSegment}`);
  }, [menuItems, pathname]);

  const currentMenu = useMemo(
    () =>
      menuItem?.subMenu?.filter(
        (item: any) => item.link === menuItem?.link || item.link === pathname,
      ),
    [menuItem, pathname],
  );

  // The header can also change the active menu, so it stays state; it is
  // reset from the route whenever the route changes.
  const routeMenuName = menuItem?.name ?? null;
  const [activeMenu, setActiveMenu] = useState<string | null>(routeMenuName);
  useEffect(() => {
    setActiveMenu(routeMenuName);
  }, [routeMenuName, pathname]);

  return (
    <MenuProvider menuItems={menuItems}>
      <div className="w-full pb-16 relative flex flex-col min-h-screen">
        {/* Desktop backdrop: the library photo, blurred and tinted navy so it
            stays atmosphere and doesn't compete with the content card. */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden lg:block"
        >
          <div className="absolute inset-0 scale-105 bg-[url('/images/kutuphane-millet.webp')] bg-cover bg-center blur-[1px] saturate-50" />
          <div className="absolute inset-0 bg-brand-primary-200/80" />
        </div>
        <div
          className="sticky top-0 z-30 lg:static lg:z-auto bg-brand-primary-200 bg-square-grid shadow-md lg:shadow-none lg:bg-black/0 lg:bg-none w-full lg:before:fixed lg:before:z-1 lg:before:top-[170px] lg:before:left-0 lg:before:w-full lg:before:h-[320px] lg:before:bg-gradient-to-b lg:before:from-brand-primary-100 lg:before:via-brand-primary-100/60 lg:before:to-transparent
    lg:after:fixed lg:after:z-[1] lg:after:top-0 lg:after:left-0 lg:after:bg-brand-primary-100 lg:after:h-[170px] lg:after:w-full lg:after:bg-square-grid"
        >
          {/* Top gradient: its own layer because bg-square-grid already uses
              background-image and lg uses both pseudo-elements. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-full bg-gradient-to-b from-black/50 to-transparent lg:fixed lg:z-[2] lg:h-[40px]"
          />
          <Header
            pathname={pathname}
            onActiveMenu={(menuName) => setActiveMenu(menuName)}
          />
        </div>
        <main className="w-full min-h-full relative z-[1]">
          <div
            className={`flex flex-col items-start bg-white lg:shadow lg:rounded-xl lg:px-4  lg:border container`}
          >
            <Breadcrumb menuItem={currentMenu} />
            <div className="w-full flex h-full">
              <Sidebar pathname={pathname} activeMenu={activeMenu} />
              <div className="flex-1 min-w-0 min-h-[650px]">{children}</div>
            </div>
            <Footer />
          </div>
        </main>
        <AudioPlayer playlists={playlists} />
      </div>
    </MenuProvider>
  );
}
