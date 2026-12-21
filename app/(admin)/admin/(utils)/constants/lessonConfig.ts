/*
 * Settings an admin can change on a default lesson's exercises (Dersler
 * page). Shared by the form and its server action, so keep it free of
 * browser and Prisma imports.
 */
import { speedMap } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import { isTestExercise } from "@/app/(student)/ogrenci/(utils)/constants/exerciseTests";

export type LessonConfigField = {
  key: string;
  label: string;
  min: number;
  max: number;
  /** Stored as the `speedMap` delay (ms); edited as its step (1–27). */
  speed?: true;
};

export type LessonConfigEntry = { group: string } & Record<
  string,
  string | number
>;

export type LessonExerciseDraft = {
  pathName: string;
  title: string;
  minDuration: number;
  config: LessonConfigEntry[] | null;
};

const SPEED_STEPS = Object.keys(speedMap).map(Number);
export const SPEED_MIN = Math.min(...SPEED_STEPS);
export const SPEED_MAX = Math.max(...SPEED_STEPS);

/** speedMap delay (ms) → step, or undefined when it isn't one of its values. */
export const speedStep = (ms: unknown) =>
  SPEED_STEPS.find((key) => speedMap[key] === ms);

const level: LessonConfigField = {
  key: "level",
  label: "Hız",
  min: SPEED_MIN,
  max: SPEED_MAX,
  speed: true,
};
const wordsPerFrame: LessonConfigField = {
  key: "wordsPerFrame",
  label: "Kelime sayısı",
  min: 1,
  max: 5,
};
const difficultyLevel: LessonConfigField = {
  key: "difficultyLevel",
  label: "Zorluk",
  min: 1,
  max: 6,
};

/**
 * Lesson settings per exercise slug, with the ranges of the exercise's own
 * control panel (`controlFields.ts`). Only these keys are saved.
 */
export const LESSON_CONFIG_FIELDS: Record<string, LessonConfigField[]> = {
  "hizli-okuma-testi": [level, wordsPerFrame],
  "anlama-testi": [],
  "goz-kaslarini-gelistirme": [
    level,
    { key: "type", label: "Egzersiz tipi", min: 1, max: 6 },
  ],
  "aktif-gorme-alanini-genisletme-1": [
    level,
    { key: "frame", label: "Çerçeve genişliği", min: 1, max: 10 },
    { key: "grid", label: "Sütun sayısı", min: 1, max: 10 },
  ],
  "aktif-gorme-alanini-genisletme-2": [level],
  "aktif-gorme-alanini-genisletme-3": [level],
  "satir-boyu-gorme-uygulamasi": [
    level,
    { key: "distance", label: "Merkeze uzaklık", min: 1, max: 60 },
    // The panel stops at 10, but lesson 16 stores 13 (Disleksi): allow it so
    // saving that lesson doesn't change it.
    { key: "letterCount", label: "Harf sayısı", min: 1, max: 15 },
  ],
  metronom: [level],
  "dogru-rengi-bul": [level],
  "dogru-kelimeyi-bil": [level, difficultyLevel, wordsPerFrame],
  "dogru-sayiyi-bul": [level, difficultyLevel],
  "hizli-gorme": [level, wordsPerFrame],
  "goz-cevikligi-artirma": [level, wordsPerFrame],
  "seviye-yukselt": [level, wordsPerFrame],
  "silinmeden-okuma": [level, wordsPerFrame],
  "silinerek-okuma": [level, wordsPerFrame],
  "odakli-okuma": [level, wordsPerFrame],
  "grup-okuma": [level, wordsPerFrame],
};

/**
 * Study groups the lesson configs cover. Newer groups use the closest of
 * these (`FALLBACK_GROUP` in `getLessonExerciseData.ts`).
 */
export const LESSON_CONFIG_GROUPS = [
  "ILKOKUL_2_3",
  "ILKOKUL_4",
  "ORTAOKUL",
  "LISE",
  "UNIVERSITE",
  "DOKTORA",
  "GENEL",
  "DISLEKSI",
] as const;

export const MIN_DURATION_MIN_SEC = 30;
export const MIN_DURATION_MAX_SEC = 3600;

export const exerciseSlug = (pathName: string) =>
  pathName.split("/").pop() ?? "";

export const configFieldsFor = (pathName: string) =>
  LESSON_CONFIG_FIELDS[exerciseSlug(pathName)];

export { isTestExercise };

const clampInt = (value: unknown, min: number, max: number) => {
  const num = Math.round(Number(value));
  if (!Number.isFinite(num)) return min;
  return Math.min(max, Math.max(min, num));
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

/**
 * Rebuilds a config with the known groups and fields only: integers within
 * each field's range, `level` as a speedMap delay. Keeps the fields the
 * config already sets (an unset field uses the exercise's own default), or
 * all of them with `allFields`. Null when there is nothing to set: the
 * exercise then runs with its own defaults.
 * An invalid speed becomes the slowest one, unless `keepInvalidSpeed` is
 * set: the form then shows it as invalid, so the admin picks one.
 */
export const sanitizeLessonConfig = (
  pathName: string,
  config: unknown,
  {
    allFields = false,
    keepInvalidSpeed = false,
  }: { allFields?: boolean; keepInvalidSpeed?: boolean } = {},
): LessonConfigEntry[] | null => {
  const known = configFieldsFor(pathName) ?? [];
  const entries = Array.isArray(config) ? config.filter(isRecord) : [];
  if (!allFields && entries.length === 0) return null;
  const fields = allFields
    ? known
    : known.filter((field) => entries.some((item) => field.key in item));
  if (fields.length === 0) return null;

  return LESSON_CONFIG_GROUPS.map((group) => {
    const found = entries.find((item) => item.group === group);
    const entry: LessonConfigEntry = { group };
    for (const field of fields) {
      const raw = found?.[field.key];
      if (field.speed) {
        const valid = speedStep(raw) !== undefined;
        const keep =
          keepInvalidSpeed && (typeof raw === "number" || typeof raw === "string");
        entry[field.key] =
          valid || keep ? (raw as number | string) : speedMap[SPEED_MIN];
      } else {
        entry[field.key] = clampInt(raw ?? field.min, field.min, field.max);
      }
    }
    return entry;
  });
};

/**
 * Config for an exercise added to lesson `order`: a copy of the same
 * exercise in the nearest earlier lesson, else the nearest later one, else
 * every field at its minimum. A copied invalid speed stays as it is, so the
 * form flags it instead of saving the slowest speed without a word.
 */
export const defaultExerciseConfig = (
  pathName: string,
  order: number,
  lessons: {
    order: number;
    LessonExercise: { pathName: string; config: unknown }[];
  }[],
) => {
  const withExercise = lessons
    .map((lesson) => ({
      order: lesson.order,
      config: lesson.LessonExercise.find((e) => e.pathName === pathName)
        ?.config,
    }))
    .filter((item) => Array.isArray(item.config));
  const earlier = withExercise
    .filter((item) => item.order <= order)
    .sort((a, b) => b.order - a.order)[0];
  const later = withExercise
    .filter((item) => item.order > order)
    .sort((a, b) => a.order - b.order)[0];
  const source = (earlier ?? later)?.config;
  return source
    ? sanitizeLessonConfig(pathName, source, { keepInvalidSpeed: true })
    : sanitizeLessonConfig(pathName, null, { allFields: true });
};
