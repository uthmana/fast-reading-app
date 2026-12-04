/*
 * Exercises that are tests: they have no lesson countdown and finish when the
 * test is done. Shared by the board and PUT /api/lessonExercises, so keep
 * this file free of other imports.
 */
export const EXERCISE_TEST_SLUGS = [
  "hizli-okuma-testi",
  "anlama-testi",
  "seviye-yukselt",
];

/** Takes a slug or a pathName like "/kelime-egzersizleri/seviye-yukselt". */
export const isTestExercise = (pathOrSlug?: string | null) =>
  EXERCISE_TEST_SLUGS.includes((pathOrSlug ?? "").split("/").pop() ?? "");
