import prisma from "@/prisma/prisma";

/**
 * A student's lesson by order, plus whether all their lessons are unlocked.
 * Same shape as `/api/lessons?order=&studentId=` (JSON round-trip keeps dates
 * as strings). With no numeric order, returns the latest unlocked lesson.
 * Without a student (staff previewing), returns the default lessons
 * (`studentId: null`) and never reports them as all completed.
 */
export const getStudentLesson = async (
  studentId: number | null,
  order: string | undefined,
) => {
  const lessons = await prisma.lesson.findMany({
    where: { studentId },
    include: { LessonExercise: true },
    orderBy: { order: "asc" },
  });

  const isAllCompleted =
    !!studentId && lessons.every((item) => item.isLocked === false);
  const orderNum = parseInt(order ?? "");
  const lesson = Number.isInteger(orderNum)
    ? lessons.find((item) => item.order === orderNum)
    : studentId
      ? lessons.findLast((item) => item.isLocked === false)
      : lessons[0];

  return JSON.parse(JSON.stringify({ isAllCompleted, lesson }));
};
