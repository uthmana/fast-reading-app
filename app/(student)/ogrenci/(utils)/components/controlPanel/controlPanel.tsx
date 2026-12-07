"use client";

import React, { useMemo } from "react";
import { useParams } from "next/navigation";
import { MdLockOutline, MdPauseCircle, MdTune } from "react-icons/md";
import ControlBuilder from "./controlBuilder/controlBuilder";
import { controlFields } from "./controlBuilder/controlFields";
import ControlReader from "./controlBuilder/controlReader";
import type {
  ControlData,
  ControlField,
  ControlVariant,
  SetControlData,
} from "./controlBuilder/types";
import type { ReadingStatusStore } from "./controlBuilder/readingStatusStore";

export type { ControlVariant };

const FIELDS_BY_SLUG: Record<string, readonly ControlField[]> = controlFields;
const EMPTY: readonly ControlField[] = [];
const ARTICLE_KEYS = new Set(["articleSelect", "categorySelect"]);

interface ControlPanelProps {
  className?: string;
  setIsLoading?: (val: boolean) => void;
  isfastTest?: boolean;
  /** Live reading test stats (reading tests only). */
  readingStatus?: ReadingStatusStore;
  controlData?: ControlData;
  setControlData?: SetControlData;
  lessonData?: { id: string; minDuration: string; order: string };
  showPauseButton?: boolean;
  onPause?: (val: boolean) => void;
  noInitialDataRequest?: boolean;
  /** light = settings card on the page, dark = compact bar in the fullscreen view. */
  variant?: ControlVariant;
  /** Dark variant only: buttons pinned at the start of the bar (timer, pause…). */
  actions?: React.ReactNode;
  /** Dark variant only: buttons pinned at the far right of the bar (pause). */
  endActions?: React.ReactNode;
}

export default function ControlPanel({
  className = "",
  setIsLoading,
  isfastTest = false,
  readingStatus,
  controlData,
  setControlData,
  lessonData,
  showPauseButton,
  onPause,
  noInitialDataRequest,
  variant = "light",
  actions,
  endActions,
}: ControlPanelProps) {
  const queryParams = useParams();
  const pathname = queryParams.slug as string;

  const isTestSlug =
    pathname === "hizli-okuma-testi" || pathname === "anlama-testi";

  // Memoised so ControlBuilder gets the same arrays on every render (the
  // panel re-renders each second while the reading timer runs).
  const { isArticleControl, isControlItems, barControls, barScore } =
    useMemo(() => {
      const fields = FIELDS_BY_SLUG[pathname] ?? EMPTY;
      const controls = isTestSlug
        ? EMPTY
        : fields.filter((item) => !ARTICLE_KEYS.has(item.inputKey));
      return {
        isArticleControl: fields.filter(
          (item) =>
            ARTICLE_KEYS.has(item.inputKey) ||
            (item.inputKey === "font" && isTestSlug),
        ),
        isControlItems: controls,
        // Fullscreen bar: the score is pinned outside the scrolling sliders.
        barControls: controls.filter((item) => item.type !== "display"),
        barScore: controls.filter((item) => item.type === "display"),
      };
    }, [pathname, isTestSlug]);

  const isLessonLocked = !!lessonData?.id;
  const isDark = variant === "dark";

  const hasContent =
    isArticleControl.length > 0 || isControlItems.length > 0 || isfastTest;
  if (!hasContent && !showPauseButton && !actions && !endActions) return null;

  const pauseButton = showPauseButton ? (
    <button
      type="button"
      onClick={() => onPause?.(true)}
      className="inline-flex shrink-0 items-center gap-2 self-center rounded-lg bg-red-600 px-4 py-2 font-semibold text-white shadow-lg transition hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <MdPauseCircle className="h-5 w-5" aria-hidden="true" />
      Durdur
    </button>
  ) : null;

  if (isDark) {
    // One slim row: actions stay put, the controls scroll sideways.
    // Groups must not shrink, or their fixed-width inputs spill out of them
    // and overlap whatever comes next in the scrolling row.
    const itemClass = "!w-max shrink-0 [&>*]:w-44 [&>*]:shrink-0";
    return (
      <div
        className={`flex w-full flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/10 bg-brand-primary-200 px-3 py-2 text-white sm:flex-nowrap ${className}`}
      >
        {actions || pauseButton ? (
          <div className="flex shrink-0 items-center gap-2 border-r border-white/10 pr-3 empty:hidden">
            {actions}
            {pauseButton}
          </div>
        ) : null}
        <div className="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto py-0.5">
          {isArticleControl.length > 0 ? (
            <ControlBuilder
              controlData={controlData}
              setControlData={setControlData}
              className={`flex items-center gap-4 ${itemClass}`}
              fields={isArticleControl}
              isTest={false}
              setIsLoading={setIsLoading}
              pathName={pathname}
              variant="dark"
            />
          ) : null}
          {barControls.length > 0 ? (
            <ControlBuilder
              controlData={controlData}
              setControlData={setControlData}
              className={`flex items-center gap-4 ${itemClass}`}
              fields={barControls}
              isTest={isLessonLocked}
              setIsLoading={setIsLoading}
              noInitialDataRequest={noInitialDataRequest}
              variant="dark"
            />
          ) : null}
        </div>
        {barScore.length > 0 ? (
          // Always visible: own row on phones, fixed width beside the
          // sliders from sm up (like the reading tests' live stats).
          <div className="order-first basis-full sm:order-none sm:w-40 sm:basis-auto sm:shrink-0">
            <ControlBuilder
              controlData={controlData}
              setControlData={setControlData}
              className="w-full"
              fields={barScore}
              isTest={isLessonLocked}
              noInitialDataRequest={true}
              variant="dark"
            />
          </div>
        ) : null}
        {isfastTest ? (
          // Own full-width row on mobile so the live stats are never scrolled away.
          <div className="order-first basis-full sm:order-none sm:basis-auto sm:shrink-0">
            <ControlReader store={readingStatus} variant="dark" />
          </div>
        ) : null}
        {endActions ? (
          <div className="ml-auto flex shrink-0 items-center gap-2 border-l border-white/10 pl-3">
            {endActions}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <section
      aria-labelledby="exercise-settings-title"
      className={`flex w-full flex-col gap-4 rounded-xl border border-brand-tertiary-100 bg-white p-4 shadow-sm sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="exercise-settings-title"
          className="flex items-center gap-2 font-oswald text-lg font-semibold text-brand-primary-200"
        >
          <MdTune className="h-5 w-5 text-brand-primary-100" aria-hidden="true" />
          Ayarlar
        </h2>
        {isLessonLocked && isControlItems.length > 0 ? (
          <p className="flex items-center gap-1.5 rounded-full bg-brand-tertiary-50 px-3 py-1 text-xs font-medium text-brand-primary-150">
            <MdLockOutline className="h-4 w-4" aria-hidden="true" />
            Bazı ayarlar ders programına göre sabittir
          </p>
        ) : null}
      </div>

      {isArticleControl.length > 0 ? (
        <ControlBuilder
          controlData={controlData}
          setControlData={setControlData}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          fields={isArticleControl}
          isTest={false}
          setIsLoading={setIsLoading}
          pathName={pathname}
          variant="light"
        />
      ) : null}

      {isControlItems.length > 0 ? (
        <ControlBuilder
          controlData={controlData}
          setControlData={setControlData}
          className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3"
          fields={isControlItems}
          isTest={isLessonLocked}
          setIsLoading={setIsLoading}
          noInitialDataRequest={noInitialDataRequest}
          variant="light"
        />
      ) : null}

      {isfastTest ? (
        <ControlReader store={readingStatus} variant="light" />
      ) : null}

      {pauseButton}
    </section>
  );
}
