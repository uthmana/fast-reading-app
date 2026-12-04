import prisma from "@/prisma/prisma";
import { isCourseComplete } from "@/app/(sertifika)/sertifika/completion";

/**
 * A student's lesson by order, plus whether the whole course is complete
 * (every exercise done; see `isCourseComplete`). Same shape as
 * `/api/lessons?order=&studentId=` (JSON round-trip keeps dates as strings).
 * With no numeric order, returns the latest unlocked lesson. Without a
 * student (staff previewing), returns the default lessons
 * (`studentId: null`) and never reports them as complete.
 */
export const getStudentLesson = async (
  studentId: number | null,
  order: string | undefined,
) => {
  const orderNum = parseInt(order ?? "");
  const byOrder = Number.isInteger(orderNum);

  const [lesson, progress] = await Promise.all([
    // Only the lesson on screen is loaded with its exercises.
    prisma.lesson.findFirst({
      where: byOrder
        ? { studentId, order: orderNum }
        : studentId
          ? { studentId, isLocked: false }
          : { studentId },
      include: { LessonExercise: true },
      orderBy: { order: byOrder || !studentId ? "asc" : "desc" },
    }),
    // For completion, just whether each exercise is done.
    studentId
      ? prisma.lesson.findMany({
          where: { studentId },
          select: { LessonExercise: { select: { isDone: true } } },
        })
      : Promise.resolve([]),
  ]);

  const isAllCompleted = !!studentId && isCourseComplete(progress);

  return JSON.parse(JSON.stringify({ isAllCompleted, lesson }));
};
