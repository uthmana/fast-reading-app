import { formatDateTime } from "@/app/(student)/ogrenci/(utils)/helpers/helpers";
import { speedMap } from "@/app/(student)/ogrenci/(utils)/constants/constants";

type RawAttempt = {
  wpm?: number | null;
  correct?: number | null;
  totalQuiz?: number | null;
  variant?: string;
  createdAt?: string | Date;
};

export type FastReadingPoint = { date: string; wpm: number };
export type UnderstandingPoint = {
  date: string;
  correct: number;
  totalQuiz: number | null;
};

export type ReadingScoreData = {
  fastReading: {
    /** Oldest first. */
    points: FastReadingPoint[];
    latest: number | null;
    best: number | null;
    count: number;
  };
  understanding: {
    /** Oldest first. */
    points: UnderstandingPoint[];
    latest: number | null;
    average: number | null;
    count: number;
  };
};

const byDate = (a: RawAttempt, b: RawAttempt) =>
  new Date(a.createdAt ?? 0).getTime() - new Date(b.createdAt ?? 0).getTime();

/** Reading-test results for the Okuma-Anlama pages, sorted and summarised. */
export function buildReadingScoreData(
  attempts: RawAttempt[] | null | undefined,
): ReadingScoreData {
  const sorted = [...(attempts ?? [])].sort(byDate);

  const fastReading: FastReadingPoint[] = sorted
    .filter((a) => a.variant === "FASTREADING")
    .map((a) => ({
      date: formatDateTime(a.createdAt) ?? "",
      wpm: Math.round(a.wpm ?? 0),
    }));

  const understanding: UnderstandingPoint[] = sorted
    .filter((a) => a.variant === "UNDERSTANDING")
    .map((a) => ({
      date: formatDateTime(a.createdAt) ?? "",
      correct: a.correct ?? 0,
      totalQuiz: a.totalQuiz ?? null,
    }));

  const wpms = fastReading.map((p) => p.wpm);
  const corrects = understanding.map((p) => p.correct);

  return {
    fastReading: {
      points: fastReading,
      latest: wpms.length ? wpms[wpms.length - 1] : null,
      best: wpms.length ? Math.max(...wpms) : null,
      count: wpms.length,
    },
    understanding: {
      points: understanding,
      latest: corrects.length ? corrects[corrects.length - 1] : null,
      average: corrects.length
        ? Math.round(corrects.reduce((sum, v) => sum + v, 0) / corrects.length)
        : null,
      count: corrects.length,
    },
  };
}

/* ------------------------- Seviye Yükselt (FASTVISION) ------------------------ */

type RawLevelUpAttempt = RawAttempt & {
  wpf?: number | null;
  /** levelUp.tsx stores the speed in ms (the speedMap value) here. */
  durationSec?: number | null;
};

export type LevelUpPoint = {
  date: string;
  wpf: number;
  speedMs: number | null;
  /** Speed level 1–27 from speedMap, or null for an unknown speed. */
  level: number | null;
  /** Share of words answered correctly, 0–100. */
  correct: number;
};

export type LevelUpData = {
  /** Oldest first. */
  points: LevelUpPoint[];
  latest: LevelUpPoint | null;
  averageCorrect: number | null;
  count: number;
};

const levelBySpeed = new Map(
  Object.entries(speedMap).map(([level, ms]) => [ms, Number(level)]),
);

/** Seviye Yükselt results for the seviye gelişim page, sorted and summarised. */
export function buildLevelUpData(
  attempts: RawLevelUpAttempt[] | null | undefined,
): LevelUpData {
  const points: LevelUpPoint[] = [...(attempts ?? [])]
    .filter((a) => a.variant === "FASTVISION")
    .sort(byDate)
    .map((a) => {
      const speedMs = a.durationSec ?? null;
      return {
        date: formatDateTime(a.createdAt) ?? "",
        wpf: a.wpf ?? 1,
        speedMs,
        level: speedMs !== null ? (levelBySpeed.get(speedMs) ?? null) : null,
        correct: a.correct ?? 0,
      };
    });

  return {
    points,
    latest: points.length ? points[points.length - 1] : null,
    averageCorrect: points.length
      ? Math.round(points.reduce((sum, p) => sum + p.correct, 0) / points.length)
      : null,
    count: points.length,
  };
}
