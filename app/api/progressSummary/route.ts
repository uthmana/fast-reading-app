import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/prisma";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
import { getProgressSummary } from "@/app/(ogrenci)/ogrenci/(utils)/api/getProgressSummary";
import {
  STAFF,
  forbidden,
  isOwned,
  isStudent,
  requireAuth,
  sessionStudentId,
  teacherOwnsStudent,
} from "@/app/(auth)/api/auth/apiAuth";

export async function GET(req: NextRequest) {
  const auth = await requireAuth([...STAFF, "STUDENT"]);
  if (auth.error) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    let studentId: number | null;

    if (isStudent(user)) {
      // Students always get their own summary, whatever ?studentId says.
      studentId = sessionStudentId(user);
    } else {
      studentId = parseInt(searchParams.get("studentId") ?? "");
      if (!Number.isInteger(studentId)) studentId = null;
      if (
        studentId &&
        (!(await isOwned(user, "student", studentId)) ||
          !(await teacherOwnsStudent(user, studentId)))
      ) {
        return forbidden();
      }

      // The admin "Eğitim Sonuçları" popup draws its charts from the
      // student's attempts: send them with the summary (same access check)
      // so the student list doesn't have to carry every attempt.
      if (studentId && searchParams.get("attempts") === "true") {
        const [summary, attempts] = await Promise.all([
          getProgressSummary(studentId),
          prisma.attempt.findMany({
            where: { studentId },
            select: {
              id: true,
              variant: true,
              wpm: true,
              correct: true,
              durationSec: true,
              createdAt: true,
            },
          }),
        ]);
        return NextResponse.json({ ...summary, attempts }, { status: 200 });
      }
    }

    return NextResponse.json(await getProgressSummary(studentId), {
      status: 200,
    });
  } catch (e) {
    const { userMessage, technicalMessage } = extractPrismaErrMsg(e);
    return NextResponse.json(
      { error: userMessage, details: technicalMessage },
      { status: 500 },
    );
  }
}
