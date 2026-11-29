import { NextRequest, NextResponse } from "next/server";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
import prisma from "@/prisma/prisma";
import { OMIT_PASSWORD, requireAuth } from "@/app/(auth)/api/auth/apiAuth";

export async function GET(req: NextRequest) {
  // Global counts across all subscribers: admin only.
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  try {
    // Run all queries in parallel (no transaction needed for reads)
    const [
      users,
      students,
      articles,
      lessons,
      successStudentsRaw,
      newStudentsRaw,
    ] = await Promise.all([
      prisma.user.count({
        where: { role: "ADMIN" },
      }),
      prisma.user.count({
        where: { role: "STUDENT" },
      }),
      prisma.article.count(),
      prisma.lesson.count(),
      prisma.attempt.findMany({
        orderBy: { wpm: "desc" },
        take: 10,
        include: {
          student: {
            include: {
              user: { select: { name: true } },
            },
          },
        },
      }),
      prisma.user.findMany({
        where: { role: "STUDENT" },
        omit: OMIT_PASSWORD,
        include: { Student: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

    const successStudents = successStudentsRaw.map((item) => ({
      createdAt: item.createdAt,
      correct: item.correct,
      wpm: item.wpm,
      name: item.student?.user?.name ?? null,
    }));

    const newStudents = newStudentsRaw.map((item) => {
      const { Student, email, name, ...rest } = item;
      return { email, name, ...rest, ...Student };
    });

    return NextResponse.json(
      {
        widget: { users, students, articles, lessons },
        successStudents,
        newStudents,
      },
      { status: 200 },
    );
  } catch (e) {
    const { userMessage, technicalMessage } = extractPrismaErrMsg(e);
    return NextResponse.json(
      { error: userMessage, details: technicalMessage },
      { status: 500 },
    );
  }
}
