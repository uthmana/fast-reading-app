/**
 * The course is complete when every lesson has exercises and all of them
 * are done. "Every lesson unlocked" isn't enough: the last lesson unlocks
 * when the one before it is finished, before its own exercises are done.
 * Used by the Dersler page (certificate link) and the certificate page.
 */
export const isCourseComplete = (
  lessons: { LessonExercise: { isDone: boolean }[] }[],
) =>
  lessons.length > 0 &&
  lessons.every(
    (lesson) =>
      lesson.LessonExercise.length > 0 &&
      lesson.LessonExercise.every((exercise) => exercise.isDone),
  );
