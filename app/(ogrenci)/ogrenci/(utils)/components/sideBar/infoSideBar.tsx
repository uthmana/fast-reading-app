import Link from "next/link";
import React from "react";
import SpeedGauge from "@/app/(ogrenci)/ogrenci/(utils)/components/speedGauge/speedGauge";

export default function InfoSideBar({
  progressSummary,
  videoItems,
  pathname,
}: {
  progressSummary: any;
  videoItems: Array<any>;
  pathname?: string;
}) {
  return (
    <aside className="min-h-96 mx-auto lg:w-64 w-full">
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
      <div className="space-y-[1px]">
        <Link
          href={"/ogrenci/dersler/videolar"}
          className={`block px-2 py-3 mb-1 bg-white border-2 border-brand-primary-50 group text-lg  hover:shadow-md hover:text-blue-600 rounded-lg  transition ${
            pathname === "/ogrenci/dersler/videolar"
              ? "text-white hover:text-white bg-gradient-to-r from-brand-primary-200 to-brand-secondary-50"
              : "text-black"
          }`}
        >
          <span
            className={`flex justify-between transition-transform items-center`}
          >
            <span className="font-oswald font-normal">Ders Videoları</span>
            <span className="font-bold max-h-fit text-xs text-white whitespace-nowrap px-1 py-[4px] bg-brand-primary-100">
              {videoItems.length}
            </span>
          </span>
        </Link>

        <Link
          href={"/ogrenci/kelime-egzersizleri/seviye-gelisim"}
          className={`block px-2 py-3 mb-1 bg-white border-2 border-brand-primary-50 group text-lg hover:text-blue-600 hover:shadow-md  rounded-lg text-black transition`}
        >
          <span
            className={`flex justify-between transition-transform items-center`}
          >
            <span className="font-oswald font-normal">
              Takistoskop Gelişimi
            </span>
            <span className="font-bold max-h-fit text-xs text-white whitespace-nowrap px-1 py-[4px] bg-brand-primary-100">
              {`${progressSummary.levelUp?.correct || "0"} / ${
                progressSummary.levelUp?.durationSec || "0"
              } ms`.trim()}
            </span>
          </span>
        </Link>
        <Link
          href={"/ogrenci/okuma-anlama-testleri/hizli-okuma-testi-gelisim"}
          className={`block px-2 py-3 mb-1 bg-white border-2 border-brand-primary-50 group text-lg hover:text-blue-600 hover:shadow-md  rounded-lg text-black transition`}
        >
          <span
            className={`flex justify-between transition-transform items-center`}
          >
            <span className="font-oswald font-normal">
              Hızlı Okuma Gelişimi
            </span>
            <span className="font-bold max-h-fit text-xs text-white whitespace-nowrap px-1 py-[4px] bg-brand-primary-100">
              {`1 dk. ${
                progressSummary.fastReadingProgress?.wpm || "0"
              } kl`.trim()}
            </span>
          </span>
        </Link>
        <Link
          href={"/ogrenci/okuma-anlama-testleri/anlama-testi-gelisim"}
          className={`block px-2 py-3 mb-1 bg-white border-2 border-brand-primary-50 group text-lg hover:text-blue-600 hover:shadow-md  rounded-lg text-black transition`}
        >
          <span
            className={`flex justify-between transition-transform items-center`}
          >
            <span className="font-oswald font-normal">Anlama Gelişimi</span>
            <span className="font-bold max-h-fit text-xs text-white whitespace-nowrap px-1 py-[4px] bg-brand-primary-100">
              {`% ${
                progressSummary.fastUnderstandingProgress?.correct || "0"
              }`.trim()}
            </span>
          </span>
        </Link>
      </div>
    </aside>
  );
}
