import prisma from "@/prisma/prisma";
import { NextRequest, NextResponse } from "next/server";
import { Attempt } from "@prisma/client";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
import {
  STAFF,
  forbidden,
  isAdmin,
  isStudent,
  requireAuth,
  sessionStudentId,
} from "@/app/(auth)/api/auth/apiAuth";

export async function GET(req: NextRequest) {
  const auth = await requireAuth([...STAFF, "STUDENT"]);
  if (auth.error) return auth.error;
  const { user } = auth;

  // Students only see their own attempts; staff only their subscriber's.
  let scope: Record<string, any> = {};
  if (isStudent(user)) {
    const studentId = sessionStudentId(user);
    if (!studentId) return forbidden();
    scope = { studentId };
  } else if (!isAdmin(user)) {
    scope = { student: { subscriberId: user.subscriberId ?? -1 } };
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (id) {
      const attempt = await prisma.attempt.findFirst({
        where: { id: parseInt(id), ...scope },
      });

      if (!attempt) {
        return NextResponse.json(
          { error: "attempt not found" },
          { status: 404 },
        );
      }

      return NextResponse.json(attempt, { status: 200 });
    }

    const attempts = await prisma.attempt.findMany({ where: scope });
    return NextResponse.json(attempts, { status: 200 });
  } catch (e) {
    console.error("Prisma Error:", e);
    const { userMessage, technicalMessage } = extractPrismaErrMsg(e);
    return NextResponse.json(
      {
        error: userMessage,
        details: technicalMessage,
      },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  // Attempts are recorded by the logged-in student for themselves only.
  const auth = await requireAuth(["STUDENT"]);
  if (auth.error) return auth.error;
  const studentId = sessionStudentId(auth.user);

  const { wpm, correct, wpf, durationSec, variant, totalQuiz }: Attempt =
    await req.json();
  if (!studentId) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  try {
    const attempt = await prisma.attempt.create({
      data: {
        wpm,
        wpf,
        correct,
        durationSec,
        studentId: studentId,
        variant,
        totalQuiz,
      },
    });
    return NextResponse.json(attempt, { status: 200 });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: "Attempt already exists" },
      { status: 400 },
    );
  }
}
