import prisma from "@/prisma/prisma";
import type { TestType } from "@prisma/client";

/**
 * The logged-in student's test attempts of the given types, oldest first,
 * with only the fields the result pages use. For student server components;
 * cheaper than `getStudentUser` when only the attempts are needed.
 */
export const getStudentAttempts = async (
  userId: string | number,
  variants: TestType[],
) => {
  const id = Number(userId);
  if (!Number.isInteger(id) || !variants.length) return [];

  const attempts = await prisma.attempt.findMany({
    where: { student: { userId: id }, variant: { in: variants } },
    orderBy: { createdAt: "asc" },
    select: {
      variant: true,
      wpm: true,
      wpf: true,
      correct: true,
      totalQuiz: true,
      durationSec: true,
      createdAt: true,
    },
  });

  // Dates as strings, like the other student helpers.
  return JSON.parse(JSON.stringify(attempts)) as Array<
    Omit<(typeof attempts)[number], "createdAt"> & { createdAt: string }
  >;
};
