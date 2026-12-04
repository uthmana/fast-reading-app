import prisma from "@/prisma/prisma";

/**
 * The logged-in user's name and the student fields the home page shows, for
 * student server components. Only these fields: the result is serialised
 * into the page, so nothing else (institution, fee, contact details) should
 * reach the browser. Load attempts with `getStudentAttempts`.
 */
export const getStudentUser = async (userId: string | number) => {
  const id = Number(userId);
  if (!Number.isInteger(id)) return null;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      name: true,
      Student: {
        select: {
          startDate: true,
          endDate: true,
          studyGroup: true,
          termsAgreed: true,
          introTestTaken: true,
        },
      },
    },
  });
  // Dates as strings, like the other student helpers.
  return user ? (JSON.parse(JSON.stringify(user)) as StudentUser) : null;
};

export type StudentUser = {
  name: string | null;
  Student: {
    startDate: string | null;
    endDate: string | null;
    studyGroup: string;
    termsAgreed: boolean;
    introTestTaken: number;
  } | null;
};
