"use client";

import {
  LessonTimerPill,
  type LessonTimer,
} from "@/app/(student)/ogrenci/(utils)/components/countDown/lessonTimer";
import Link from "next/link";
import { MdArrowBack, MdPauseCircle, MdPlayCircle } from "react-icons/md";

type Props = {
  lessonData:
    | {
        id: string;
        minDuration: string;
        order: string;
        pathname?: string | undefined;
      }
    | undefined;
  /** Lesson countdown to show; omit when the exercise has none. */
  timer?: LessonTimer;
  handlePlay?: (() => void) | undefined;
  isReadingTest?: {} | undefined;
  setIsReadingTestPause?: (val: boolean) => void;
  /** Rendered next to the action buttons (e.g. the overlay's Durdur button). */
  extraActions?: React.ReactNode;
  /** Smaller buttons for the fullscreen control bar. */
  compact?: boolean;
};

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/** Lesson countdown + header actions for the exercise board. */
const LessonExerciseTags = ({
  lessonData,
  timer,
  handlePlay,
  isReadingTest,
  setIsReadingTestPause,
  extraActions,
  compact = false,
}: Props) => {
  if (
    !timer &&
    !lessonData?.id &&
    !handlePlay &&
    !isReadingTest &&
    !extraActions
  ) {
    return null;
  }

  return (
    <div
      className={`flex items-center gap-2 ${compact ? "flex-nowrap" : "flex-wrap"}`}
    >
      {timer && <LessonTimerPill timer={timer} />}

      {lessonData?.id && (
        <Link
          href="/ogrenci/dersler"
          aria-label="Derslere Dön"
          className={`inline-flex items-center gap-2 rounded-lg bg-white/10 text-sm font-semibold ${compact ? "px-2 py-1.5" : "px-3 py-2"} text-white ring-1 ring-white/20 transition hover:bg-white/20 ${focusRing}`}
        >
          <MdArrowBack className="h-5 w-5" aria-hidden="true" />
          <span className={compact ? "sr-only" : "hidden sm:inline"}>
            Derslere Dön
          </span>
        </Link>
      )}

      {handlePlay && (
        <button
          type="button"
          onClick={handlePlay}
          className={`inline-flex items-center gap-2 rounded-lg bg-brand-secondary-300 px-5 py-2.5 font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-brand-secondary-200 ${focusRing}`}
        >
          <MdPlayCircle className="h-6 w-6" aria-hidden="true" />
          Başla
        </button>
      )}

      {isReadingTest && (
        <button
          type="button"
          onClick={() => setIsReadingTestPause?.(true)}
          aria-label="Durdur"
          className={`inline-flex items-center gap-1.5 rounded-lg bg-red-600 font-semibold ${compact ? "px-3 py-1.5 text-sm" : "px-4 py-2"} text-white shadow-lg transition hover:bg-red-700 ${focusRing}`}
        >
          <MdPauseCircle className="h-5 w-5" aria-hidden="true" />
          <span className={compact ? "hidden sm:inline" : ""}>Durdur</span>
        </button>
      )}

      {extraActions}
    </div>
  );
};

export default LessonExerciseTags;
