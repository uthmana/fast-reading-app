import prisma from "@/prisma/prisma";

export const EMPTY_PROGRESS_SUMMARY = {
  lessons: { correct: 0, done: 0, total: 0 },
  levelUp: null,
  fastReadingProgress: null,
  fastUnderstandingProgress: null,
};

/** Lesson completion (%, done and total exercises) and latest attempt per test variant for one student. */
export const getProgressSummary = async (studentId: number | null) => {
  if (!studentId) return EMPTY_PROGRESS_SUMMARY;

  const [
    studentLessons,
    levelUp,
    fastReadingProgress,
    fastUnderstandingProgress,
  ] = await Promise.all([
    prisma.lesson.findMany({
      where: { studentId },
      include: { LessonExercise: true },
    }),
    prisma.attempt.findFirst({
      where: { variant: "FASTVISION", studentId },
      orderBy: { createdAt: "desc" },
      select: { wpf: true, durationSec: true, createdAt: true },
    }),
    prisma.attempt.findFirst({
      where: { variant: "FASTREADING", studentId },
      orderBy: { createdAt: "desc" },
      select: { wpm: true, createdAt: true },
    }),
    prisma.attempt.findFirst({
      where: { variant: "UNDERSTANDING", studentId },
      orderBy: { createdAt: "desc" },
      select: { correct: true, createdAt: true },
    }),
  ]);

  const totalLessonExercises = studentLessons.flatMap(
    (lesson) => lesson.LessonExercise,
  );
  const completedCount = totalLessonExercises.filter(
    (exercise) => exercise.isDone,
  ).length;
  const lessonsPercent =
    totalLessonExercises.length > 0
      ? Math.round((completedCount / totalLessonExercises.length) * 100)
      : 0;

  return {
    lessons: {
      correct: lessonsPercent,
      done: completedCount,
      total: totalLessonExercises.length,
    },
    levelUp,
    fastReadingProgress,
    fastUnderstandingProgress,
  };
};
