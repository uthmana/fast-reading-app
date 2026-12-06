/*
 * Exercises that are tests: they have no lesson countdown and finish when the
 * test is done. Shared by the board and PUT /api/lessonExercises, so keep
 * this file free of other imports.
 */

/**
 * Each test exercise and the Attempt variant it saves. PUT
 * /api/lessonExercises only marks a test done once the student has saved an
 * attempt of that variant after opening it.
 */
export const EXERCISE_TEST_VARIANTS = {
  "hizli-okuma-testi": "FASTREADING",
  "anlama-testi": "UNDERSTANDING",
  "seviye-yukselt": "FASTVISION",
} as const;

export const EXERCISE_TEST_SLUGS = Object.keys(EXERCISE_TEST_VARIANTS);

const slugOf = (pathOrSlug?: string | null) =>
  (pathOrSlug ?? "").split("/").pop() ?? "";

/** Takes a slug or a pathName like "/kelime-egzersizleri/seviye-yukselt". */
export const isTestExercise = (pathOrSlug?: string | null) =>
  EXERCISE_TEST_SLUGS.includes(slugOf(pathOrSlug));

/** The Attempt variant a test exercise saves, or undefined for other exercises. */
export const testExerciseVariant = (pathOrSlug?: string | null) =>
  EXERCISE_TEST_VARIANTS[
    slugOf(pathOrSlug) as keyof typeof EXERCISE_TEST_VARIANTS
  ];
