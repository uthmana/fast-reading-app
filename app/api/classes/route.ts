import { NextRequest, NextResponse } from "next/server";
import { Class } from "@prisma/client";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
import prisma from "@/prisma/prisma";
import {
  STAFF,
  forbidden,
  isOwned,
  requireAuth,
  scopeWhere,
  sessionTeacherId,
  teacherOwnsClass,
  tenantSubscriberId,
} from "@/app/(auth)/api/auth/apiAuth";
import { parseFilter } from "../(utils)/queryFilter";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const subscriberParam = searchParams.get("subscriber");
    const parsed = parseFilter(searchParams.get("where"), {
      subscriberId: "int",
    });
    if (parsed.error) return parsed.error;
    const where = parsed.filter;

    const subscriberOptions =
      searchParams.get("subscriber-options") && user.subscriberId
        ? { subscriberId: user.subscriberId }
        : undefined;

    // `?where` (with `?subscriber=true`, as getClassOptionsById sends it)
    // filters the classes themselves.
    const classWhere = where && subscriberParam ? where : subscriberOptions;

    const scoped = scopeWhere(user, classWhere);
    const myTeacherId = await sessionTeacherId(user);
    const classes = await prisma.class.findMany({
      where:
        myTeacherId !== undefined
          ? { AND: [scoped ?? {}, { teacherId: myTeacherId }] }
          : scoped,
      orderBy: { createdAt: "desc" },
      include: { students: true },
    });

    return NextResponse.json(classes, { status: 200 });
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
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;

  const { id, name, studyGroup, teacherId, subscriberId, active }: Class | any =
    await req.json();
  if (!name || !studyGroup || !teacherId) {
    return NextResponse.json(
      { error: "Girdiğiniz bilgi hatalıdır" },
      { status: 400 },
    );
  }
  // A teacher always creates/edits classes assigned to themselves.
  const myTeacherId = await sessionTeacherId(auth.user);
  const parsedTeacherId =
    myTeacherId ?? (teacherId ? parseInt(teacherId) : teacherId);
  const parsedsubscriberId = tenantSubscriberId(auth.user, subscriberId);

  if (!(await isOwned(auth.user, "teacher", parsedTeacherId))) {
    return forbidden();
  }
  if (id && !(await isOwned(auth.user, "class", id))) return forbidden();
  if (id && !(await teacherOwnsClass(auth.user, id))) return forbidden();

  try {
    if (id) {
      const classData = await prisma.class.findUnique({
        where: { id },
      });
      if (classData) {
        const classItem = await prisma.class.update({
          where: { id },
          data: {
            name,
            studyGroup,
            active,
            teacher: {
              connect: { id: parsedTeacherId },
            },
            subscriber: {
              connect: { id: parsedsubscriberId },
            },
          },
        });
        return NextResponse.json(classItem, { status: 200 });
      }
    }

    const classData = await prisma.class.create({
      data: {
        name,
        studyGroup,
        active,
        teacher: {
          connect: { id: parsedTeacherId },
        },
        subscriber: {
          connect: { id: parsedsubscriberId },
        },
      },
    });

    return NextResponse.json(classData, { status: 200 });
  } catch (err) {
    console.log(err);
    return NextResponse.json({ error: "Sınıf zaten mevcut." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;

  const { id }: Class = await req.json();
  if (!id) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik." }, { status: 400 });
  }
  if (!(await isOwned(auth.user, "class", id))) return forbidden();
  if (!(await teacherOwnsClass(auth.user, id))) return forbidden();
  try {
    if (id) {
      const exitClass = await prisma.class.delete({
        where: { id },
      });

      return NextResponse.json({}, { status: 201 });
    }
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: "Sınıf zaten mevcut değildir" },
      { status: 400 },
    );
  }
}
