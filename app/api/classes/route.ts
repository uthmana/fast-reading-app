import { NextRequest, NextResponse } from "next/server";
import { Class } from "@prisma/client";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
import prisma from "@/prisma/prisma";
import {
  STAFF,
  forbidden,
  isOwned,
  parseWhere,
  requireAuth,
  scopeWhere,
  tenantSubscriberId,
} from "@/app/(auth)/api/auth/apiAuth";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const subscriberParam = searchParams.get("subscriber");
    const where = parseWhere(searchParams.get("where"));
    if (where === null) {
      return NextResponse.json(
        { error: "Invalid 'where' parameter" },
        { status: 400 },
      );
    }

    const subscriberOptions =
      searchParams.get("subscriber-options") && user.subscriberId
        ? { subscriberId: user.subscriberId }
        : undefined;

    // `?where` filters classes when `?subscriber` is set, otherwise it filters
    // the included students (existing client contract).
    const classWhere = where && subscriberParam ? where : subscriberOptions;
    const studentWhere = where && !subscriberParam ? where : undefined;

    const classes = await prisma.class.findMany({
      where: scopeWhere(user, classWhere),
      orderBy: { createdAt: "desc" },
      include: {
        students: studentWhere ? { where: studentWhere } : true,
      },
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
  const parsedTeacherId = teacherId ? parseInt(teacherId) : teacherId;
  const parsedsubscriberId = tenantSubscriberId(auth.user, subscriberId);

  if (!(await isOwned(auth.user, "teacher", parsedTeacherId))) {
    return forbidden();
  }
  if (id && !(await isOwned(auth.user, "class", id))) return forbidden();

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
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  if (!(await isOwned(auth.user, "class", id))) return forbidden();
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
