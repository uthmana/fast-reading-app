import { NextRequest, NextResponse } from "next/server";
import { Student, User } from "@prisma/client";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
import prisma from "@/prisma/prisma";
import { lessonData } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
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
      include: {
        user: { omit: OMIT_PASSWORD },
        class: true,
        attempts: true,
        Subscriber: true,
        lessons: {
          include: { LessonExercise: true },
        },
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

      return { ...student, progressPercent: lessonsPercent };
    });

    return NextResponse.json(enhancedData, { status: 200 });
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

const parseIntroTest = (v: unknown) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= 3 ? n : undefined;
};

export async function PUT(req: Request) {
  const auth = await requireAuth([...STAFF, "STUDENT"]);
  if (auth.error) return auth.error;
  const { user } = auth;

  const body: Student | any = await req.json();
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
    const { startDate, endDate, studyGroup } = body;
    id = body.id;
    if (!id || !startDate || !endDate || !studyGroup) {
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
    console.log(err);
    return NextResponse.json(
      { error: "Öğrenci bulunamadı." },
      { status: 400 },
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;
  const { user: me } = auth;

  const body: User | any = await req.json();
  const {
    id,
    name,
    username,
    password,
    active,
    startDate,
    endDate,
    studyGroup,
    classId,
    gender,
    fee,
    introTestTaken,
  } = body;
  // Unique columns: a blank optional e-mail is stored as null, not "".
  const email = blankToNull(body.email);
  const tcId = blankToNull(body.tcId);
  // This endpoint only ever creates/edits students.
  const role = "STUDENT";
  // Non-admins always act on their own subscriber (and its credit).
  const subscriberId = tenantSubscriberId(me, body.subscriberId);
  // Registrations are admin-only (see /api/registration).
  const regno = isAdmin(me) ? body.regno : undefined;

  if (!(await isOwned(me, "class", parseInt(classId)))) return forbidden();
  // Teachers may only place students in their own classes.
  if (!(await teacherOwnsClass(me, parseInt(classId)))) return forbidden();

  if (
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
                  connect: { id: parseInt(classId) },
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
      return NextResponse.json([], { status: 201 });
    }

    // Checked before the credit is taken, so a clash costs nothing.
    const taken = await findUserConflicts({ username, email, tcId });
    if (Object.keys(taken).length) return conflictResponse(taken);

    // Take one credit and create the student in one transaction. The
    // decrement only matches while credit > 0, so concurrent requests can't
    // all pass a stale check; if the create fails the credit is restored.
    const user = await prisma.$transaction(async (tx) => {
      const { count } = await tx.subscriber.updateMany({
        where: { id: subscriberId, credit: { gt: 0 } },
        data: { credit: { decrement: 1 } },
      });
      if (count === 0) throw new NoCreditError();

      return tx.user.create({
        omit: OMIT_PASSWORD,
        data: {
          name,
          username,
          tcId,
          email,
          password: password,
          role: role,
          ...(role === "STUDENT"
            ? {
                Student: {
                  create: {
                    startDate,
                    endDate,
                    fee,
                    introTestTaken,
                    gender: gender,
                    studyGroup: studyGroup,
                    class: {
                      connect: { id: parseInt(classId) },
                    },
                    Subscriber: {
                      connect: { id: subscriberId },
                    },
                  },
                },
              }
            : {}),
        },
        include: {
          Student: true,
        },
      });
    });

    // If a student was created, automatically assign the first lesson's
    // exercises to them (create Progress rows with done: false). Other
    // lessons remain locked until unlocked by completing the current lesson.
    if (role === "STUDENT" && user.Student) {
      try {
        const studentId = user.Student.id;
        const studentLessons = await prisma.$transaction(
          lessonData.map((item) =>
            prisma.lesson.create({
              data: {
                ...item,
                student: {
                  connect: { id: studentId },
                },
                LessonExercise: {
                  create: item.LessonExercise.map((exercise: any) => ({
                    ...exercise,
                    ...(exercise.config != null
                      ? { config: exercise.config }
                      : {}),
                  })),
                },
              },
            }),
          ),
        );
      } catch (e) {
        console.error("Error assigning first lesson to student:", e);
      }
    }

    // If a registration number is provided, mark the registration as processed from the registration form. This is used to track which registrations have been converted into actual student accounts.
    if (regno) {
      await prisma.registration.update({
        where: { id: parseInt(regno) },
        data: {
          isProcessed: true,
        },
      });
    }

    return NextResponse.json(user, { status: 201 });
  } catch (err) {
    if (err instanceof NoCreditError) {
      return NextResponse.json(
        { error: "Krediniz yükseltmemiz gerekiyor" },
        { status: 400 },
      );
    }
    return saveErrorResponse(err);
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;

  const { id }: User = await req.json();

  if (!id) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik." }, { status: 400 });
  }
  if (!(await isOwned(auth.user, "student", id))) return forbidden();
  if (!(await teacherOwnsStudent(auth.user, id))) return forbidden();

  try {
    await prisma.student.delete({
      where: { id },
    });
    return NextResponse.json({}, { status: 201 });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: "Öğrenci bulunamadı." },
      { status: 400 },
    );
  }
}
