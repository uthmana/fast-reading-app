import prisma from "@/prisma/prisma";
import { isCourseComplete } from "@/app/(certificate)/sertifika/completion";

/**
 * A student's lesson by order, plus whether the whole course is complete
 * (every exercise done; see `isCourseComplete`). A JSON round-trip keeps
 * dates as strings.
 * With no numeric order, returns the latest unlocked lesson. Without a
 * student (staff previewing), returns the default lessons (the oldest
 * `studentId: null` copy, see `getDefaultLessonIds`) and never reports them
 * as complete.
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
      // Exercises in id order: the admin Dersler page saves them that way.
      include: { LessonExercise: { orderBy: { id: "asc" } } },
      // The id breaks ties between copies of the default lessons, so staff
      // preview the oldest one, which the admin Dersler page edits.
      orderBy: [
        { order: byOrder || !studentId ? "asc" : "desc" },
        { id: "asc" },
      ],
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
