import { NextRequest, NextResponse } from "next/server";
import { prismaErrorResponse } from "@/app/api/(utils)/errorResponse";
import { parseId, readJson } from "../(utils)/request";
import prisma from "@/prisma/prisma";
import { forbidden, requireAuth, sessionStudentId } from "@/app/(auth)/api/auth/apiAuth";
import { testExerciseVariant } from "@/app/(ogrenci)/ogrenci/(utils)/constants/exerciseTests";

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const idsParam = searchParams.get("ids");
  let ids: string[] = [];
  try {
    if (idsParam) {
      ids = idsParam.split(",").map((id) => id.trim());
      const exerciseIds = ids.map(parseId);
      if (!ids.length || ids.length > 100 || exerciseIds.includes(null)) {
        return NextResponse.json(
          { error: "Geçersiz egzersiz listesi." },
          { status: 400 },
        );
      }

      const exercises = await prisma.exercise.findMany({
        where: {
          id: { in: exerciseIds as number[] },
        },
      });
      return NextResponse.json(exercises, { status: 200 });
    }

    const exercises = await prisma.exercise.findMany();
    return NextResponse.json(exercises, { status: 200 });
  } catch (e) {
    console.error("Prisma Error:", e);
    return prismaErrorResponse(e);
  }
}

// Allowance for clock and network delay on the minimum time check.
const SLACK_SEC = 5;
// An exercise opened longer ago than this has to be opened again.
const MAX_OPEN_MS = 24 * 60 * 60 * 1000;

export async function PUT(req: Request) {
  // Only the student who owns the lesson can mark its exercises done.
  const auth = await requireAuth(["STUDENT"]);
  if (auth.error) return auth.error;
  const studentId = sessionStudentId(auth.user);
  if (!studentId) return forbidden();

  try {
    const json = await readJson(req);
    if (json.error) return json.error;
    const id = parseId(json.body.id);
    const lessonId = parseId(json.body.lessonId);

    if (!id || !lessonId) {
      return NextResponse.json(
        { error: "Zorunlu alanlar eksik." },
        { status: 400 },
      );
    }

    const owned = await prisma.lessonExercise.findFirst({
      // Only exercises of the student's own, unlocked lessons.
      where: { id, lessonId, lesson: { studentId, isLocked: false } },
      select: { id: true, pathName: true, minDuration: true, isDone: true, updatedAt: true },
    });
    if (!owned) return forbidden();

    // The countdown runs in the browser, so also check on the server that
    // minDuration has passed since the student opened the exercise (the
    // page stores that time in updatedAt). The open must also be recent:
    // a row nobody opened still has its creation time there. Tests have no
    // countdown: they count once the student has saved that test's attempt
    // since opening it.
    const testVariant = testExerciseVariant(owned.pathName);
    const openedAt = owned.updatedAt ?? new Date(0);
    if (!owned.isDone && testVariant) {
      const attempt = await prisma.attempt.findFirst({
        where: { studentId, variant: testVariant, createdAt: { gte: openedAt } },
        select: { id: true },
      });
      if (!attempt) {
        return NextResponse.json(
          { error: "Önce testi tamamlayın." },
          { status: 400 },
        );
      }
    } else if (!owned.isDone) {
      const elapsedMs = Date.now() - openedAt.getTime();
      const minMs = Math.max(0, owned.minDuration - SLACK_SEC) * 1000;
      if (elapsedMs < minMs || elapsedMs > MAX_OPEN_MS) {
        return NextResponse.json(
          { error: "Egzersiz süresi henüz dolmadı." },
          { status: 400 },
        );
      }
    }

    // Mark exercise as done. An exercise that is already done isn't written
    // again: that would move updatedAt, which is also the completion date
    // the certificate shows. The unlock below still runs, so a repeat call
    // repairs a next lesson left locked by an interrupted save.
    const updatedExercise = owned.isDone
      ? await prisma.lessonExercise.findUnique({ where: { id } })
      : await prisma.lessonExercise.update({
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
      { error: "Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin." },
      { status: 500 },
    );
  }
}
