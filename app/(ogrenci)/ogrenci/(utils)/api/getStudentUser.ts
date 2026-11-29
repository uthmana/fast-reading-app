import prisma from "@/prisma/prisma";

/**
 * The logged-in user's record with their student attempts, for student server
 * components. Same shape as the old `/api/users?username=` response (JSON
 * round-trip keeps dates as strings), without the password.
 */
export const getStudentUser = async (userId: string | number) => {
  const id = Number(userId);
  if (!Number.isInteger(id)) return null;

  const user = await prisma.user.findUnique({
    where: { id },
    omit: { password: true },
    include: {
      Student: { include: { attempts: true } },
      Subscriber: true,
    },
  });
  return user ? JSON.parse(JSON.stringify(user)) : null;
};
