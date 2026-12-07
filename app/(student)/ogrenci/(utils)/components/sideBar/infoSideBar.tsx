import Link from "next/link";
import React, { ReactElement } from "react";
import {
  MdOndemandVideo,
  MdPsychology,
  MdSpeed,
  MdVisibility,
} from "react-icons/md";
import SpeedGauge from "@/app/(student)/ogrenci/(utils)/components/speedGauge/speedGauge";

function StatLink({
  href,
  icon,
  label,
  value,
  active = false,
}: {
  href: string;
  icon: ReactElement;
  label: string;
  value: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`group grid min-w-0 grid-cols-[auto_1fr] items-center gap-x-2 gap-y-2 rounded-xl border bg-white p-3 lg:grid-cols-[auto_1fr_auto] lg:gap-x-3 lg:px-3 lg:py-2.5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-primary-50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 ${
        active
          ? "border-brand-primary-100 ring-1 ring-brand-primary-100"
          : "border-brand-tertiary-100"
      }`}
    >
      <span
        className={`order-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
          active
            ? "bg-brand-primary-100 text-white"
            : "bg-brand-tertiary-50 text-brand-primary-100 group-hover:bg-brand-primary-100 group-hover:text-white"
        }`}
      >
        {icon}
      </span>
      <span className="order-3 col-span-2 min-w-0 font-oswald text-sm leading-tight text-brand-primary-200 lg:order-2 lg:col-span-1 lg:truncate lg:text-base">
        {label}
      </span>
      <span className="order-2 justify-self-end whitespace-nowrap rounded-md bg-brand-tertiary-50 lg:order-3 px-2 py-1 text-xs font-bold text-brand-primary-100">
        {value}
      </span>
    </Link>
  );
}

export default function InfoSideBar({
  progressSummary,
  videoItems,
  pathname,
}: {
  progressSummary: any;
  videoItems: Array<any>;
  pathname?: string;
}) {
  const iconClass = "h-5 w-5";

  return (
    <aside className="mx-auto w-full shrink-0 lg:sticky lg:top-4 lg:w-64">
      <Link
        href={"/ogrenci/dersler"}
        className="mb-3 block rounded-xl border border-brand-tertiary-100 bg-white px-4 pb-3 pt-4 shadow-sm transition hover:shadow-md"
      >
        <SpeedGauge
          size="sm"
          label="Ders İlerlemesi"
          unit="%"
          prefixUnit
          max={100}
          value={progressSummary?.lessons?.correct || 0}
          zones={[{ to: 100, color: "#1D4E89" }]}
        />
      </Link>
      <nav
        aria-label="Gelişim"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:flex-col"
      >
        <StatLink
          href="/ogrenci/dersler/videolar"
          active={pathname === "/ogrenci/dersler/videolar"}
          icon={<MdOndemandVideo className={iconClass} aria-hidden="true" />}
          label="Ders Videoları"
          value={`${videoItems.length}`}
        />
        <StatLink
          href="/ogrenci/kelime-egzersizleri/seviye-gelisim"
          icon={<MdVisibility className={iconClass} aria-hidden="true" />}
          label="Takistoskop Gelişimi"
          value={`${progressSummary.levelUp?.correct || "0"} / ${
            progressSummary.levelUp?.durationSec || "0"
          } ms`.trim()}
        />
        <StatLink
          href="/ogrenci/okuma-anlama-testleri/hizli-okuma-testi-gelisim"
          icon={<MdSpeed className={iconClass} aria-hidden="true" />}
          label="Hızlı Okuma Gelişimi"
          value={`1 dk. ${
            progressSummary.fastReadingProgress?.wpm || "0"
          } kl`.trim()}
        />
        <StatLink
          href="/ogrenci/okuma-anlama-testleri/anlama-testi-gelisim"
          icon={<MdPsychology className={iconClass} aria-hidden="true" />}
          label="Anlama Gelişimi"
          value={`% ${
            progressSummary.fastUnderstandingProgress?.correct || "0"
          }`.trim()}
        />
      </nav>
    </aside>
  );
}
