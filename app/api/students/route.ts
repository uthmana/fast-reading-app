import { NextRequest, NextResponse } from "next/server";
import { prismaErrorResponse } from "@/app/api/(utils)/errorResponse";
import prisma from "@/prisma/prisma";
import { getDefaultLessonTemplate } from "../(utils)/defaultLessons";
import {
  OMIT_PASSWORD,
  STAFF,
  forbidden,
  isAdmin,
  isOwned,
  isStudent,
  requireAuth,
  scopeWhere,
  sessionStudentId,
  sessionTeacherId,
  teacherOwnsClass,
  teacherOwnsStudent,
  tenantSubscriberId,
} from "@/app/(auth)/api/auth/apiAuth";
import { parseFilter } from "../(utils)/queryFilter";
import {
  blankToNull,
  conflictResponse,
  findUserConflicts,
  saveErrorResponse,
} from "../(utils)/userConflicts";
import { deleteStudentRecords } from "../(utils)/deleteStudents";
import {
  bool,
  dateText,
  optionalId,
  parseId,
  parseStudyGroups,
  readJson,
  requireId,
  text,
} from "../(utils)/request";

const GENDERS = ["MALE", "FEMALE", "OTHER"] as const;
const parseGender = (v: unknown) =>
  GENDERS.find((g) => g === v) as (typeof GENDERS)[number] | undefined;
/** Fee: a whole, non-negative amount; undefined when not sent, null when invalid. */
const parseFee = (v: unknown) =>
  v === undefined || v === null || v === ""
    ? undefined
    : Number.isSafeInteger(v) && (v as number) >= 0
      ? (v as number)
      : null;

/** Thrown inside the create transaction when the kurum has no credit left. */
class NoCreditError extends Error {}

export async function GET(req: NextRequest) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const progressParam = searchParams.get("progresspercent");
    // No client filters these by `where`; reject it rather than build raw
    // Prisma filters from the URL.
    const parsed = parseFilter(searchParams.get("where"), {});
    if (parsed.error) return parsed.error;

    // Teachers only see students in classes assigned to them.
    const scoped = scopeWhere(user, undefined);
    const myTeacherId = await sessionTeacherId(user);
    const students: any[] = await prisma.student.findMany({
      where:
        myTeacherId !== undefined
          ? { AND: [scoped ?? {}, { class: { teacherId: myTeacherId } }] }
          : scoped,
      // Attempts and lessons are not sent (results come from
      // /api/progressSummary); lesson completion is only loaded for
      // ?progresspercent.
      include: {
        user: { omit: OMIT_PASSWORD },
        class: true,
        Subscriber: true,
        ...(progressParam
          ? {
              lessons: {
                select: { LessonExercise: { select: { isDone: true } } },
              },
            }
          : {}),
      },
      orderBy: {
        user: {
          createdAt: "desc",
        },
      },
    });

    if (!students.length) {
      return NextResponse.json([], { status: 200 });
    }

    if (!progressParam) {
      return NextResponse.json(students, { status: 200 });
    }

    // Get studentLesson percentage
    const enhancedData = students?.map((student: any) => {
      const totalLessonExercises = student?.lessons?.flatMap(
        (lesson: any) => lesson.LessonExercise,
      );

      const completedCount = totalLessonExercises.filter(
        (exercise: any) => exercise.isDone,
      ).length;

      const lessonsPercent =
        totalLessonExercises.length > 0
          ? Math.round((completedCount / totalLessonExercises.length) * 100)
          : 0;

      const { lessons, ...rest } = student;
      return { ...rest, progressPercent: lessonsPercent };
    });

    return NextResponse.json(enhancedData, { status: 200 });
  } catch (e) {
    console.error("Prisma Error:", e);
    return prismaErrorResponse(e);
  }
}

const parseIntroTest = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= 3 ? n : undefined;
};

export async function PUT(req: Request) {
  const auth = await requireAuth([...STAFF, "STUDENT"]);
  if (auth.error) return auth.error;
  const { user } = auth;

  const json = await readJson(req);
  if (json.error) return json.error;
  const { body } = json;
  const termsAgreed =
    typeof body.termsAgreed === "boolean" ? body.termsAgreed : undefined;
  const introTestTaken = parseIntroTest(body.introTestTaken);

  let id: number;
  let data: Record<string, any>;

  if (isStudent(user)) {
    // Students may only update their own onboarding flags; dates and study
    // group in the body are ignored.
    const ownId = sessionStudentId(user);
    if (!ownId) return forbidden();
    id = ownId;
    // The intro test only moves one part forward at a time, so a student
    // can't skip parts with ?introtest=3. Other values (e.g. the current
    // one, sent with termsAgreed) are ignored.
    let nextIntroTest: number | undefined;
    if (introTestTaken !== undefined) {
      const current = await prisma.student.findUnique({
        where: { id: ownId },
        select: { introTestTaken: true },
      });
      if (current && introTestTaken === current.introTestTaken + 1) {
        nextIntroTest = introTestTaken;
      }
    }
    data = {
      ...(termsAgreed !== undefined ? { termsAgreed } : {}),
      ...(nextIntroTest !== undefined ? { introTestTaken: nextIntroTest } : {}),
    };
  } else {
    const parsedId = requireId(body.id);
    if (parsedId.error) return parsedId.error;
    id = parsedId.id;
    const startDate = dateText(body.startDate);
    const endDate = dateText(body.endDate);
    const studyGroup = parseStudyGroups([body.studyGroup])?.[0];
    if (!startDate || !endDate || !studyGroup) {
      return NextResponse.json({ error: "Zorunlu alanlar eksik." }, { status: 400 });
    }
    if (!(await isOwned(user, "student", id))) return forbidden();
    if (!(await teacherOwnsStudent(user, id))) return forbidden();
    data = {
      startDate,
      endDate,
      studyGroup,
      ...(termsAgreed !== undefined ? { termsAgreed } : {}),
      ...(introTestTaken !== undefined ? { introTestTaken } : {}),
    };
  }

  try {
    const student = await prisma.student.update({
      where: { id },
      data,
      include: {
        user: { omit: OMIT_PASSWORD },
      },
    });

    return NextResponse.json(student, { status: 200 });
  } catch (err) {
    console.error(err);
    return prismaErrorResponse(err);
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;
  const { user: me } = auth;

  const json = await readJson(req);
  if (json.error) return json.error;
  const { body } = json;
  const parsedId = optionalId(body.id);
  if (parsedId.error) return parsedId.error;
  const { id } = parsedId;
  const name = text(body.name);
  const username = text(body.username);
  const password = text(body.password);
  const active = bool(body.active);
  const startDate = dateText(body.startDate);
  const endDate = dateText(body.endDate);
  const studyGroup = parseStudyGroups([body.studyGroup])?.[0];
  const classId = parseId(body.classId);
  const gender = parseGender(body.gender);
  const fee = parseFee(body.fee);
  const introTestTaken = parseIntroTest(body.introTestTaken);
  if (fee === null) {
    return NextResponse.json({ error: "Geçersiz ücret." }, { status: 400 });
  }
  // Unique columns: a blank optional e-mail is stored as null, not "".
  const email = blankToNull(body.email);
  const tcId = blankToNull(body.tcId);
  // This endpoint only ever creates/edits students.
  const role = "STUDENT";
  // Non-admins always act on their own subscriber (and its credit).
  const subscriberId = tenantSubscriberId(me, body.subscriberId);
  // Registrations are admin-only (see /api/registration).
  const regno = isAdmin(me) ? parseId(body.regno) : null;

  if (!classId) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik." }, { status: 400 });
  }
  if (!(await isOwned(me, "class", classId))) return forbidden();
  // Teachers may only place students in their own classes.
  if (!(await teacherOwnsClass(me, classId))) return forbidden();

  if (
    !name ||
    !username ||
    !tcId ||
    !password ||
    !startDate ||
    !endDate ||
    !studyGroup ||
    !classId ||
    !gender ||
    !subscriberId
  ) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik." }, { status: 400 });
  }

  try {
    if (id) {
      if (!(await isOwned(me, "student", id))) return forbidden();
      if (!(await teacherOwnsStudent(me, id))) return forbidden();
      const userExit = await prisma.student.findUnique({
        where: { id },
        include: {
          user: true,
        },
      });
      if (userExit) {
        // Name every value another user already has, before writing.
        const taken = await findUserConflicts(
          { username, email, tcId },
          userExit.user.id,
        );
        if (Object.keys(taken).length) return conflictResponse(taken);

        const pwd =
          userExit.user.password !== password
            ? password
            : userExit.user.password;

        const user = await prisma.user.update({
          where: { id: userExit.user.id },
          omit: OMIT_PASSWORD,
          data: {
            name,
            email,
            username,
            tcId,
            password: pwd,
            role: role,
            active,
            Student: {
              update: {
                startDate,
                endDate,
                studyGroup: studyGroup,
                gender: gender,
                introTestTaken,
                fee,
                class: {
                  connect: { id: classId },
                },
                Subscriber: {
                  connect: { id: subscriberId },
                },
              },
            },
          },
        });
        return NextResponse.json(user, { status: 200 });
      }
      return NextResponse.json({ error: "Öğrenci bulunamadı." }, { status: 404 });
    }

    // Checked before the credit is taken, so a clash costs nothing.
    const taken = await findUserConflicts({ username, email, tcId });
    if (Object.keys(taken).length) return conflictResponse(taken);

    // The default lessons as edited on the admin Dersler page, read before
    // the transaction so it stays short.
    const lessonTemplate = await getDefaultLessonTemplate();

    // Take one credit and create the student in one transaction. The
    // decrement only matches while credit > 0, so concurrent requests can't
    // all pass a stale check; if the create fails the credit is restored.
    const user = await prisma.$transaction(async (tx) => {
      const { count } = await tx.subscriber.updateMany({
        where: { id: subscriberId, credit: { gt: 0 } },
        data: { credit: { decrement: 1 } },
      });
      if (count === 0) throw new NoCreditError();

      const created = await tx.user.create({
        omit: OMIT_PASSWORD,
        data: {
          name,
          username,
          tcId,
          email,
          password: password,
          role: role,
          Student: {
            create: {
              startDate,
              endDate,
              fee,
              introTestTaken,
              gender: gender,
              studyGroup: studyGroup,
              class: {
                connect: { id: classId },
              },
              Subscriber: {
                connect: { id: subscriberId },
              },
            },
          },
        },
        include: {
          Student: true,
        },
      });

      // Every student gets a copy of the default lessons (only the first
      // unlocked). Same transaction, so a student is never left without
      // lessons. Nested creates insert in array order, so exercise ids keep
      // the template's order.
      const studentId = created.Student!.id;
      for (const item of lessonTemplate) {
        await tx.lesson.create({
          data: {
            ...item,
            student: { connect: { id: studentId } },
            LessonExercise: { create: item.LessonExercise },
          },
        });
      }
      return created;
    }, { timeout: 20_000 });

    // Mark the application this student came from as processed. The student
    // already exists, so a failure here must not report the save as failed.
    if (regno) {
      try {
        await prisma.registration.update({
          where: { id: regno },
          data: { isProcessed: true },
        });
      } catch (e) {
        console.error("Could not mark registration as processed:", e);
      }
    }

    return NextResponse.json(user, { status: 201 });
  } catch (err) {
    if (err instanceof NoCreditError) {
      return NextResponse.json(
        { error: "Krediniz kalmadı. Lütfen kredi yükleyin." },
        { status: 400 },
      );
    }
    return saveErrorResponse(err);
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;

  const json = await readJson(req);
  if (json.error) return json.error;
  const parsedId = requireId(json.body.id);
  if (parsedId.error) return parsedId.error;
  const { id } = parsedId;
  if (!(await isOwned(auth.user, "student", id))) return forbidden();
  if (!(await teacherOwnsStudent(auth.user, id))) return forbidden();

  const exists = await prisma.student.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!exists) {
    return NextResponse.json({ error: "Öğrenci bulunamadı." }, { status: 404 });
  }

  try {
    // Removes the student's results, lessons and login too (the kurum's
    // credit is not refunded).
    await prisma.$transaction((tx) => deleteStudentRecords(tx, [id]));
    return NextResponse.json({}, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Öğrenci silinemedi. Lütfen tekrar deneyin." },
      { status: 500 },
    );
  }
}
