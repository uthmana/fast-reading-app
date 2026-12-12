"use client";

import React from "react";
import { useState, ReactElement, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { MdErrorOutline, MdPauseCircle } from "react-icons/md";
import ControlPanel from "../controlPanel/controlPanel";
import LessonExerciseTags from "../lessons/lessonExerciseTags/LessonExerciseTags";
import WoodenFrame from "../woodenFrame/woodenFrame";
import Icon, { categoryIcon } from "../icons/Icon";
import { useLessonTimer } from "../countDown/lessonTimer";
import { useMenu } from "@/app/(student)/ogrenci/(utils)/providers/menuProvider";
import { isTestExercise } from "@/app/(student)/ogrenci/(utils)/constants/exerciseTests";
import type { ReadingStatusStore } from "../controlPanel/controlBuilder/readingStatusStore";
import type {
  ControlData,
  SetControlData,
} from "../controlPanel/controlBuilder/types";

interface WhiteboardProps {
  description: ReactElement;
  pause?: boolean;
  isfastTest?: boolean;
  readingStatus?: ReadingStatusStore;
  controlData?: ControlData;
  setControlData?: SetControlData;
  children?: React.ReactNode;
  saveProgress?: () => void;
  lessonData?: {
    id: string;
    minDuration: string;
    order: string;
    pathname?: string;
  };
  onPause?: (val: boolean) => void;
  countDownDuration?: (v: number) => void;
  isArticleSelectReq?: boolean;
  setIsReadingTestPause?: (val: boolean) => void;
  stopPlaying?: boolean;
}

export default function Whiteboard({
  description,
  pause,
  isfastTest = false,
  readingStatus,
  lessonData,
  controlData,
  setControlData,
  saveProgress,
  children,
  onPause,
  countDownDuration,
  isArticleSelectReq,
  setIsReadingTestPause,
  stopPlaying,
}: WhiteboardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [playError, setPlayError] = useState("");
  const readingContainerRef = useRef<HTMLDivElement>(null);

  const pathname = usePathname();
  const { menuItems } = useMenu();
  const currentMenu = menuItems.find((menu) =>
    menu.subMenu?.some((sub) => sub.link === pathname),
  );
  const title =
    currentMenu?.subMenu.find((sub) => sub.link === pathname)?.name ??
    "Egzersiz";

  useEffect(() => {
    const shouldStop = stopPlaying || (!isfastTest && pause);

    if (shouldStop && isPlaying) {
      setIsPlaying(false);
    }

    document.documentElement.style.overflow =
      isPlaying && !shouldStop ? "hidden" : "";

    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [isPlaying, pause, isfastTest, stopPlaying]);

  // Lesson countdown. Its value lives outside React state so a tick doesn't
  // re-render this board and the running exercise every second.
  const hasLessonTimer =
    !!lessonData?.minDuration && !isTestExercise(lessonData.pathname);
  const lessonTimer = useLessonTimer({
    initialSeconds: parseInt(lessonData?.minDuration || "0"),
    enabled: hasLessonTimer,
    running: isPlaying,
    onTick: countDownDuration,
    onFinish: saveProgress,
  });

  useEffect(() => {
    setPlayError("");
  }, [controlData?.articleSelect]);

  const handlePlay = () => {
    if (isArticleSelectReq && !controlData?.articleSelect) {
      setPlayError("Önce kategori ve makale seçmeniz gerekiyor.");
      return;
    }
    setPlayError("");
    // Exercises with a score (brain exercises) start every play from 0.
    if (controlData?.resultDisplay) {
      setControlData?.((prev) => ({
        ...prev,
        resultDisplay: { right: 0, wrong: 0, net: 0 },
      }));
    }
    setIsPlaying(true);
    onPause?.(false);
  };

  const handleControlPause = (val: boolean) => {
    setIsPlaying(false);
    onPause?.(val);
  };

  // Escape does what the overlay's pause button does.
  const pauseFromOverlay = () => {
    if (isfastTest) {
      setIsReadingTestPause?.(true);
    } else {
      handleControlPause(true);
    }
  };
  const pauseRef = useRef(pauseFromOverlay);
  pauseRef.current = pauseFromOverlay;

  useEffect(() => {
    if (!isPlaying) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") pauseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPlaying]);

  // Leaving the tab stops the exercise, so lesson time (and the metronome)
  // doesn't run while nobody is watching. Tests keep going: their timer is
  // clock-based and seviye yükselt would lose its run.
  const pausesWhenHidden = !isTestExercise(lessonData?.pathname);
  useEffect(() => {
    if (!isPlaying || !pausesWhenHidden) return;
    const onVisibilityChange = () => {
      if (document.hidden) pauseRef.current();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [isPlaying, pausesWhenHidden]);

  return (
    <div className="mb-5 flex min-w-0 flex-col gap-4 px-3 lg:px-5">
      {/* Header */}
      <section
        aria-labelledby="exercise-title"
        className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 p-4 text-white shadow-sm sm:p-5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-brand-primary-50/30 blur-3xl"
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20"
            >
              <Icon
                name={categoryIcon(currentMenu?.icon)}
                className="h-6 w-6"
              />
            </span>
            <div className="min-w-0">
              <h2
                id="exercise-title"
                className="break-words font-oswald text-xl font-semibold leading-tight sm:text-2xl"
              >
                {title}
              </h2>
              {(currentMenu?.name || lessonData?.id) && (
                <ul className="mt-1.5 flex flex-wrap gap-1.5 text-xs font-semibold">
                  {currentMenu?.name && (
                    <li className="rounded-full bg-white/10 px-2.5 py-0.5 ring-1 ring-white/20">
                      {currentMenu.name}
                    </li>
                  )}
                  {lessonData?.id && (
                    <li className="rounded-full bg-brand-secondary-300/20 px-2.5 py-0.5 text-brand-secondary-100 ring-1 ring-brand-secondary-300/40">
                      Ders egzersizi
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Board */}
      <WoodenFrame
        className="!min-h-[460px] !rounded-xl"
        font={controlData?.font}
        isLoading={isLoading}
      >
        <div className="py-6">{description}</div>
      </WoodenFrame>

      {/* Settings */}
      <ControlPanel
        variant="light"
        setIsLoading={setIsLoading}
        isfastTest={isfastTest}
        lessonData={lessonData}
        readingStatus={readingStatus}
        controlData={controlData}
        setControlData={setControlData}
      />

      {/* Start bar: right under the settings, so the student plays after
          setting up. */}
      <section
        aria-label="Egzersizi başlat"
        className="flex flex-col gap-3 rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 p-4 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
      >
        {playError && (
          <p
            role="alert"
            className="flex items-center gap-1.5 rounded-lg bg-red-500/20 px-3 py-1.5 text-sm font-medium text-red-100 ring-1 ring-red-300/40"
          >
            <MdErrorOutline className="h-4 w-4 shrink-0" aria-hidden="true" />
            {playError}
          </p>
        )}
        <div className="sm:ml-auto">
          <LessonExerciseTags
            lessonData={lessonData}
            timer={hasLessonTimer ? lessonTimer : undefined}
            handlePlay={handlePlay}
          />
        </div>
      </section>

      {/* Fullscreen exercise. Portalled to <body>: the layout's <main> is
          `relative z-[1]`, a stacking context that would keep this overlay
          below the header (z-30) and the music button (z-40). */}
      {isPlaying &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="fixed inset-0 z-[60] flex flex-col bg-brand-primary-200"
          >
            <WoodenFrame
              className="min-h-0 flex-1 !rounded-none !border-0"
              innerClassName="!p-0"
              font={controlData?.font}
              innerRef={readingContainerRef}
              isLoading={isLoading}
              loaderVariant="subtle"
            >
              {children}
            </WoodenFrame>

            {/* The page's settings panel stays mounted underneath and loads
              the word list, so this one doesn't request it again. */}
            <ControlPanel
              variant="dark"
              className="shrink-0"
              setIsLoading={setIsLoading}
              noInitialDataRequest={true}
              controlData={controlData}
              setControlData={setControlData}
              isfastTest={isfastTest}
              lessonData={lessonData}
              readingStatus={readingStatus}
              actions={
                <LessonExerciseTags
                  compact
                  lessonData={lessonData}
                  timer={hasLessonTimer ? lessonTimer : undefined}
                />
              }
              endActions={
                // Reading tests pause the test; other exercises stop playing.
                <button
                  type="button"
                  onClick={pauseFromOverlay}
                  aria-label="Durdur"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white shadow transition hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <MdPauseCircle className="h-5 w-5" aria-hidden="true" />
                  <span className="hidden sm:inline">Durdur</span>
                </button>
              }
            />
          </div>,
          document.body,
        )}
    </div>
  );
}
