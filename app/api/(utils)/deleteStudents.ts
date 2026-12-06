import type { Prisma } from "@prisma/client";

/**
 * Deletes students completely: their attempts, lessons and lesson exercises
 * (none of which cascade in the schema), then their User rows, which cascade
 * to Student. Deleting only the Student row would fail on the attempts and
 * leave a User that can still log in. Run it inside a transaction.
 */
export async function deleteStudentRecords(
  tx: Prisma.TransactionClient,
  studentIds: number[],
) {
  if (!studentIds.length) return;
  const students = await tx.student.findMany({
    where: { id: { in: studentIds } },
    select: { userId: true },
  });
  await tx.attempt.deleteMany({ where: { studentId: { in: studentIds } } });
  await tx.lessonExercise.deleteMany({
    where: { lesson: { studentId: { in: studentIds } } },
  });
  await tx.lesson.deleteMany({ where: { studentId: { in: studentIds } } });
  await tx.user.deleteMany({
    where: { id: { in: students.map((s) => s.userId) } },
  });
}
