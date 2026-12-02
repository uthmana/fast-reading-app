"use client";

import { useEffect, useState } from "react";
import { IoMdLock } from "react-icons/io";
import { MdClose, MdInfoOutline } from "react-icons/md";
import LessonBoard from "../lessonBoard/lessonBoard";
import LessonNavClient from "./lessonNavClient";
import LessonCongrats from "./lessonCongrats";
import LessonExerciseItem, { LessonExerciseState } from "./lessonExerciseItem";
import { generateCertificateSerial } from "@/app/(sertifika)/sertifika/helpers";
import { useMenu } from "@/app/(ogrenci)/ogrenci/(utils)/providers/menuProvider";
import { hasMenuVideo } from "@/app/(ogrenci)/ogrenci/(utils)/helpers/menuVideos";
import InfoSideBar from "@/app/(ogrenci)/ogrenci/(utils)/components/sideBar/infoSideBar";

export default function LessonList({
  maxOrder = 40,
  session,
  lessonData,
  progressSummary,
}: {
  id?: string;
  maxOrder?: number;
  session: { user: { student: any; role: string } };
  lessonData: { lesson: any; isAllCompleted: boolean; serial?: string } | null;
  progressSummary: any;
}) {
  const { menuItems } = useMenu();
  const videoItems = menuItems?.filter(hasMenuVideo);
  const currentLesson = lessonData?.lesson;
  const isAllCompleted = lessonData?.isAllCompleted ?? false;
  const student = session.user.student;
  const serial = isAllCompleted
    ? generateCertificateSerial(student.id, student.startDate)
    : "";

  const isStudent = session?.user?.role === "STUDENT";
  // Staff preview default lessons: always open, never "done".
  const unlocked = isStudent ? !currentLesson?.isLocked : true;
  const exercises: any[] = currentLesson?.LessonExercise ?? [];
  const doneCount = exercises.filter((e) => isStudent && e?.isDone).length;
  const total = exercises.length;
  const percent = total ? Math.round((doneCount / total) * 100) : 0;
  const order = currentLesson?.order || 1;

  // Why a locked or finished exercise can't be opened, shown under its card.
  const [notice, setNotice] = useState<{ idx: number; text: string } | null>(
    null,
  );
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(t);
  }, [notice]);

  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-5 px-3 lg:flex-row">
      <InfoSideBar
        progressSummary={progressSummary}
        videoItems={videoItems}
        pathname={"/ogrenci/dersler"}
      />

      <LessonBoard>
        {isAllCompleted ? (
          <LessonCongrats serial={serial} />
        ) : (
          <>
            <header className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 px-4 py-4 text-white shadow-sm sm:px-6 sm:py-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-primary-50/30 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-brand-secondary-300/20 blur-3xl"
              />
              <div className="relative flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-secondary-150">
                    Ders {order} / {maxOrder}
                    {!unlocked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] normal-case tracking-normal text-white">
                        <IoMdLock className="h-3 w-3" aria-hidden="true" />
                        Kilitli
                      </span>
                    )}
                  </p>
                  <h1 className="mt-1 font-oswald text-lg font-semibold leading-tight sm:text-2xl">
                    Aşağıdaki egzersizleri yapınız
                  </h1>
                </div>
                <LessonNavClient order={order} maxOrder={maxOrder} />
              </div>

              {total > 0 && (
                <div className="relative mt-4 sm:mt-5">
                  <div className="mb-1.5 flex justify-between text-xs text-white/75">
                    <span>
                      {doneCount}/{total} egzersiz tamamlandı
                    </span>
                    <span className="font-semibold text-white">%{percent}</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Ders ilerlemesi"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                    className="h-1.5 w-full overflow-hidden rounded-full bg-white/15"
                  >
                    <div
                      className="h-full rounded-full bg-brand-secondary-300 transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              )}
            </header>

            {total === 0 ? (
              <div className="rounded-xl border border-dashed border-brand-tertiary-100 bg-white px-4 py-10 text-center text-sm text-gray-500">
                Bu derste egzersiz bulunmuyor.
              </div>
            ) : (
              <ol className="flex flex-col gap-2">
                {exercises.map((lesson: any, idx: number) => {
                  const isDone = isStudent && lesson?.isDone;
                  const linkPath = `/ogrenci${lesson.pathName}?q=${lesson.id}`;
                  const linkAllowed = unlocked && !isDone;
                  const state: LessonExerciseState = linkAllowed
                    ? "available"
                    : !unlocked
                      ? "locked"
                      : "done";

                  return (
                    <li key={lesson.pathName + idx} className="min-w-0">
                      <LessonExerciseItem
                        index={idx + 1}
                        title={lesson?.title}
                        minutes={lesson.minDuration / 60}
                        href={linkPath}
                        state={state}
                        onBlockedClick={() => {
                          if (!unlocked) {
                            setNotice({
                              idx,
                              text: "Bu egzersiz kilitli. Önce atanan dersi tamamlayın.",
                            });
                          } else if (isDone) {
                            setNotice({
                              idx,
                              text: "Bu egzersizi zaten tamamladınız.",
                            });
                          }
                        }}
                      />
                      <div role="status" aria-live="polite">
                        {notice?.idx === idx ? (
                          <p className="mt-1.5 flex items-start gap-2 rounded-lg border border-brand-tertiary-100 bg-brand-tertiary-10 px-3 py-2 text-sm text-brand-primary-200">
                            <MdInfoOutline
                              className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary-100"
                              aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1">
                              {notice.text}
                            </span>
                            <button
                              type="button"
                              onClick={() => setNotice(null)}
                              aria-label="Uyarıyı kapat"
                              className="-my-0.5 shrink-0 rounded p-0.5 text-gray-500 transition hover:bg-brand-tertiary-50 hover:text-brand-primary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50"
                            >
                              <MdClose className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </>
        )}
      </LessonBoard>
    </div>
  );
}
