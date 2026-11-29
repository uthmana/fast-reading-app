import { NextRequest, NextResponse } from "next/server";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
import prisma from "@/prisma/prisma";
import { forbidden, requireAuth, sessionStudentId } from "@/app/(auth)/api/auth/apiAuth";

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const idsParam = searchParams.get("ids");
  let ids: string[] = [];
  try {
    if (idsParam) {
      ids = decodeURIComponent(idsParam)
        .split(",")
        .map((id) => id.trim());
      if (!ids.length) {
        return NextResponse.json(
          { error: "Exercise not found" },
          { status: 404 },
        );
      }

      const exercises = await prisma.exercise.findMany({
        where: {
          id: { in: ids?.map((item) => parseInt(item)) },
        },
      });
      return NextResponse.json(exercises, { status: 200 });
    }

    const exercises = await prisma.exercise.findMany();
    return NextResponse.json(exercises, { status: 200 });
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

export async function PUT(req: Request) {
  // Only the student who owns the lesson can mark its exercises done.
  const auth = await requireAuth(["STUDENT"]);
  if (auth.error) return auth.error;
  const studentId = sessionStudentId(auth.user);
  if (!studentId) return forbidden();

  try {
    const body = await req.json();
    const { id, lessonId } = body;

    if (!id || !lessonId) {
      return NextResponse.json(
        { error: "Missing id or lessonId" },
        { status: 400 },
      );
    }

    const owned = await prisma.lessonExercise.findFirst({
      where: { id, lessonId, lesson: { studentId } },
      select: { id: true },
    });
    if (!owned) return forbidden();

    // Mark exercise as done
    const updatedExercise = await prisma.lessonExercise.update({
      where: { id },
      data: { isDone: true },
    });

    // Check if ANY unfinished exercise exists
    const unfinishedExercise = await prisma.lessonExercise.findFirst({
      where: {
        lessonId,
        isDone: false,
      },
    });

    const allDone = !unfinishedExercise;

    if (allDone) {
      const currentLesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
        select: { order: true },
      });

      if (currentLesson) {
        const nextOrder = currentLesson.order + 1;

        await prisma.lesson.updateMany({
          where: { studentId, order: nextOrder },
          data: { isLocked: false },
        });
      }
    }

    return NextResponse.json(updatedExercise);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
