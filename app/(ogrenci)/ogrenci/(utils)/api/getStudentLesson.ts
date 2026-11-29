import prisma from "@/prisma/prisma";

/**
 * A student's lesson by order, plus whether all their lessons are unlocked.
 * Same shape as `/api/lessons?order=&studentId=` (JSON round-trip keeps dates
 * as strings). With no numeric order, returns the latest unlocked lesson.
 */
export const getStudentLesson = async (
  studentId: number | null,
  order: string | undefined,
) => {
  if (!studentId) return { isAllCompleted: false, lesson: undefined };

  const lessons = await prisma.lesson.findMany({
    where: { studentId },
    include: { LessonExercise: true },
    orderBy: { order: "asc" },
  });

  const isAllCompleted = lessons.every((item) => item.isLocked === false);
  const orderNum = parseInt(order ?? "");
  const lesson = Number.isInteger(orderNum)
    ? lessons.find((item) => item.order === orderNum)
    : lessons.findLast((item) => item.isLocked === false);

  return JSON.parse(JSON.stringify({ isAllCompleted, lesson }));
};
