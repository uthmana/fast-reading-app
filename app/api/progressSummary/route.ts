import { NextRequest, NextResponse } from "next/server";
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
    let studentId: number | null;

    if (isStudent(user)) {
      // Students always get their own summary, whatever ?studentId says.
      studentId = sessionStudentId(user);
    } else {
      studentId = parseInt(new URL(req.url).searchParams.get("studentId") ?? "");
      if (!Number.isInteger(studentId)) studentId = null;
      if (
        studentId &&
        (!(await isOwned(user, "student", studentId)) ||
          !(await teacherOwnsStudent(user, studentId)))
      ) {
        return forbidden();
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
