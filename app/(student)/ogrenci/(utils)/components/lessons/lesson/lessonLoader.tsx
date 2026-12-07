"use client";

import InfoSideBar from "@/app/(student)/ogrenci/(utils)/components/sideBar/infoSideBar";
import LessonBoard from "../lessonBoard/lessonBoard";

export default function LessonLoader() {
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-5 px-3 lg:flex-row">
      <InfoSideBar
        progressSummary={{}}
        videoItems={[]}
        pathname={"/ogrenci/dersler"}
      />

      <LessonBoard>
        <div
          role="status"
          aria-label="Ders yükleniyor"
          className="flex flex-col gap-4"
        >
          <div className="animate-pulse rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 px-4 py-4 shadow-sm sm:px-6 sm:py-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <div className="h-2.5 w-24 rounded bg-white/20" />
                <div className="h-5 w-56 max-w-full rounded bg-white/25" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-full bg-white/15" />
                <div className="h-3 w-10 rounded bg-white/20" />
                <div className="h-9 w-9 rounded-full bg-white/15" />
              </div>
            </div>
            <div className="mt-6 h-1.5 w-full rounded-full bg-white/15" />
          </div>

          <ul className="flex flex-col gap-2">
            {Array.from({ length: 8 }, (_, idx) => (
              <li
                key={idx}
                className="flex animate-pulse items-center gap-3 rounded-xl border border-brand-tertiary-100 bg-white px-3 py-3 shadow-sm sm:gap-4 sm:px-4"
              >
                <div className="h-10 w-10 shrink-0 rounded-lg bg-brand-tertiary-50" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-2/5 rounded bg-gray-200" />
                  <div className="h-2.5 w-20 rounded bg-gray-100" />
                </div>
                <div className="h-6 w-16 rounded-full bg-gray-100" />
              </li>
            ))}
          </ul>
        </div>
      </LessonBoard>
    </div>
  );
}
