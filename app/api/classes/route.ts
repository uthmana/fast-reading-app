import { NextRequest, NextResponse } from "next/server";
import { prismaErrorResponse } from "@/app/api/(utils)/errorResponse";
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
import {
  optionalId,
  parseId,
  parseStudyGroups,
  readJson,
  requireId,
} from "../(utils)/request";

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
    return prismaErrorResponse(e);
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;

  const json = await readJson(req);
  if (json.error) return json.error;
  const { body } = json;
  const parsedId = optionalId(body.id);
  if (parsedId.error) return parsedId.error;
  const { id } = parsedId;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const studyGroup = parseStudyGroups([body.studyGroup])?.[0];
  const active = typeof body.active === "boolean" ? body.active : undefined;
  const { subscriberId } = body;
  if (!name || !studyGroup || !body.teacherId) {
    return NextResponse.json(
      { error: "Girdiğiniz bilgi hatalıdır" },
      { status: 400 },
    );
  }
  // A teacher always creates/edits classes assigned to themselves.
  const myTeacherId = await sessionTeacherId(auth.user);
  const parsedTeacherId = myTeacherId ?? parseId(body.teacherId);
  if (!parsedTeacherId) {
    return NextResponse.json({ error: "Geçersiz öğretmen." }, { status: 400 });
  }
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
      return NextResponse.json({ error: "Sınıf bulunamadı." }, { status: 404 });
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
    console.error(err);
    return prismaErrorResponse(err);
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
  if (!(await isOwned(auth.user, "class", id))) return forbidden();
  if (!(await teacherOwnsClass(auth.user, id))) return forbidden();

  try {
    await prisma.class.delete({ where: { id } });
    return NextResponse.json({}, { status: 200 });
  } catch (err) {
    // e.g. the class still has students (P2003, "bağlantılı kayıtlar").
    console.error(err);
    return prismaErrorResponse(err);
  }
}
