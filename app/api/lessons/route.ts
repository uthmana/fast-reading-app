import { NextRequest, NextResponse } from "next/server";
import { prismaErrorResponse } from "@/app/api/(utils)/errorResponse";
import prisma from "@/prisma/prisma";
import {
  STAFF,
  forbidden,
  isAdmin,
  isOwned,
  isStudent,
  requireAuth,
  sessionStudentId,
  teacherOwnsStudent,
} from "@/app/(auth)/api/auth/apiAuth";
import { optionalId, parseId, readJson, requireId } from "../(utils)/request";

export async function GET(req: NextRequest) {
  const auth = await requireAuth([...STAFF, "STUDENT"]);
  if (auth.error) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const order = searchParams.get("order");

    // Students always get their own lessons. Staff may pass ?studentId for a
    // student of their subscriber; without it they get the template lessons
    // (studentId null).
    let studentId: number | null;
    if (isStudent(user)) {
      studentId = sessionStudentId(user);
      if (!studentId) return forbidden();
    } else {
      const param = parseInt(searchParams.get("studentId") ?? "");
      studentId = Number.isInteger(param) ? param : null;
      if (
        studentId &&
        (!(await isOwned(user, "student", studentId)) ||
          !(await teacherOwnsStudent(user, studentId)))
      ) {
        return forbidden();
      }
    }

    if (id) {
      const lessonId = parseId(id);
      if (!lessonId) {
        return NextResponse.json(
          { error: "Geçersiz kayıt numarası." },
          { status: 400 },
        );
      }
      const lesson = await prisma.lesson.findUnique({
        where: { studentId, id: lessonId },
        include: {
          LessonExercise: true,
        },
      });
      if (!lesson) {
        return NextResponse.json(
          { error: "Ders bulunamadı." },
          { status: 404 },
        );
      }

      return NextResponse.json(lesson, { status: 200 });
    }
    if (order === "undefined" && !studentId) {
      const lesson = await prisma.lesson.findMany({
        where: { studentId },
        include: {
          LessonExercise: true,
        },
        orderBy: { order: "asc" },
      });

      if (!lesson) {
        return NextResponse.json(
          { error: "Ders bulunamadı." },
          { status: 404 },
        );
      }

      const filteredLesson = lesson.find(
        (item: any) => item.order === parseInt("1"),
      );

      return NextResponse.json(
        { isAllCompleted: false, lesson: filteredLesson },
        { status: 200 },
      );
    }
    if (order === "undefined" && studentId) {
      const lesson = await prisma.lesson.findMany({
        where: { studentId },
        include: {
          LessonExercise: true,
        },
        orderBy: { order: "asc" },
      });

      if (!lesson) {
        return NextResponse.json(
          { error: "Ders bulunamadı." },
          { status: 404 },
        );
      }
      const isAllCompleted = lesson.every(
        (item: any) => item.isLocked === false,
      );

      //Find student current lesson
      const filteredLesson = lesson.findLast(
        (item: any) => item.isLocked === false,
      );

      return NextResponse.json(
        { isAllCompleted, lesson: filteredLesson },
        { status: 200 },
      );
    }
    if (order && !studentId) {
      const lesson = await prisma.lesson.findMany({
        where: { studentId, order: parseInt(order) },
        include: {
          LessonExercise: true,
        },
      });

      if (!lesson) {
        return NextResponse.json(
          { error: "Ders bulunamadı." },
          { status: 404 },
        );
      }

      const filteredLesson = lesson.find(
        (item: any) => item.order === parseInt(order),
      );

      return NextResponse.json(
        { isAllCompleted: false, lesson: filteredLesson },
        { status: 200 },
      );
    }
    if (order && studentId) {
      const lesson = await prisma.lesson.findMany({
        where: { studentId },
        include: {
          LessonExercise: true,
        },
      });

      if (!lesson) {
        return NextResponse.json(
          { error: "Ders bulunamadı." },
          { status: 404 },
        );
      }

      const isAllCompleted = lesson.every(
        (item: any) => item.isLocked === false,
      );
      const filteredLesson = lesson.find(
        (item: any) => item.order === parseInt(order),
      );

      return NextResponse.json(
        { isAllCompleted, lesson: filteredLesson },
        { status: 200 },
      );
    }

    const lessons = await prisma.lesson.findMany({
      where: { studentId },
      orderBy: { createdAt: "asc" },
      include: {
        LessonExercise: true,
      },
    });

    return NextResponse.json(lessons, { status: 200 });
  } catch (e) {
    console.error("Prisma Error:", e);
    return prismaErrorResponse(e);
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;

  const json = await readJson(req);
  if (json.error) return json.error;
  const { title, Exercise } = json.body;
  const parsedId = optionalId(json.body.id);
  if (parsedId.error) return parsedId.error;
  const { id } = parsedId;

  if (!title || !Exercise) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik." }, { status: 400 });
  }

  try {
    if (id) {
      const lessonExit = await prisma.lesson.findUnique({ where: { id } });

      if (lessonExit) {
        return NextResponse.json(lessonExit, { status: 200 });
      }
    }

    return NextResponse.json([], { status: 201 });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: "Bu ders zaten var." },
      { status: 400 },
    );
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;
  const { user } = auth;

  const json = await readJson(req);
  if (json.error) return json.error;
  const parsedId = requireId(json.body.id);
  if (parsedId.error) return parsedId.error;
  const { id } = parsedId;

  // Template lessons (no student) are global: admin only. Student lessons:
  // only staff of that student's subscriber.
  const target = await prisma.lesson.findUnique({
    where: { id },
    select: { studentId: true },
  });
  if (!target) {
    return NextResponse.json({ error: "Ders bulunamadı." }, { status: 404 });
  }
  const allowed = target.studentId
    ? (await isOwned(user, "student", target.studentId)) &&
      (await teacherOwnsStudent(user, target.studentId))
    : isAdmin(user);
  if (!allowed) return forbidden();

  try {
    // The exercises don't cascade, so remove them with the lesson.
    await prisma.$transaction([
      prisma.lessonExercise.deleteMany({ where: { lessonId: id } }),
      prisma.lesson.delete({ where: { id } }),
    ]);
    return NextResponse.json({}, { status: 200 });
  } catch (err) {
    console.error(err);
    return prismaErrorResponse(err);
  }
}
