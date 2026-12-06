import prisma from "@/prisma/prisma";
import {
  OMIT_PASSWORD,
  STAFF,
  forbidden,
  isOwned,
  requireAuth,
  scopeWhere,
  tenantSubscriberId,
} from "@/app/(auth)/api/auth/apiAuth";
import { parseFilter } from "../(utils)/queryFilter";
import {
  bool,
  optionalId,
  readJson,
  requireId,
  text,
} from "../(utils)/request";
import { prismaErrorResponse } from "@/app/api/(utils)/errorResponse";
import { NextRequest, NextResponse } from "next/server";
import {
  blankToNull,
  conflictResponse,
  findUserConflicts,
  saveErrorResponse,
} from "../(utils)/userConflicts";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const parsed = parseFilter(searchParams.get("where"), {
      subscriberId: "int",
    });
    if (parsed.error) return parsed.error;
    const where = parsed.filter;

    // `?subscriber-options` used to mean "only my subscriber's teachers"; every
    // non-admin request is now scoped that way, so it only matters for ADMIN.
    const subscriberOptions =
      searchParams.get("subscriber-options") && user.subscriberId
        ? { subscriberId: user.subscriberId }
        : undefined;

    // Teachers only ever see themselves (teachers table, class form dropdown).
    const scoped = scopeWhere(user, where ?? subscriberOptions);
    const teachers = await prisma.teacher.findMany({
      where:
        user.role === "TEACHER"
          ? { AND: [scoped ?? {}, { userId: Number(user.id) || -1 }] }
          : scoped,
      orderBy: { createdAt: "desc" },
      include: { user: { omit: OMIT_PASSWORD }, subscriber: true },
    });
    return NextResponse.json(teachers, { status: 200 });
  } catch (e) {
    console.error("Prisma Error:", e);
    return prismaErrorResponse(e);
  }
}

export async function POST(req: Request) {
  // TEACHER role may only view teachers (authPermissions.teachers).
  const auth = await requireAuth(["ADMIN", "SUBSCRIBER"]);
  if (auth.error) return auth.error;

  const json = await readJson(req);
  if (json.error) return json.error;
  const { body } = json;
  const parsedId = optionalId(body.id);
  if (parsedId.error) return parsedId.error;
  const { id } = parsedId;
  const name = text(body.name);
  const username = text(body.username);
  const password = text(body.password);
  const address = text(body.address);
  const active = bool(body.active);
  // Unique column: a blank optional e-mail is stored as null, not "".
  const email = blankToNull(body.email);
  // This endpoint only ever creates/edits teachers.
  const role = "TEACHER";
  const subscriberId = tenantSubscriberId(auth.user, body.subscriberId);
  if (!name || !username || !password || !subscriberId) {
    return NextResponse.json({ error: "Zorunlu alanlar eksik." }, { status: 400 });
  }

  try {
    if (id) {
      if (!(await isOwned(auth.user, "teacher", id))) return forbidden();
      const userExit = await prisma.teacher.findUnique({
        where: { id },
        include: {
          user: true,
          subscriber: true,
        },
      });
      if (userExit) {
        // Name every value another user already has, before writing.
        const taken = await findUserConflicts(
          { username, email },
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
            password: pwd,
            role: role,
            active,
            address,
            Teacher: {
              update: {
                active: active,
                subscriber: {
                  connect: { id: subscriberId },
                },
              },
            },
          },
        });
        return NextResponse.json(user, { status: 200 });
      }
      return NextResponse.json(
        { error: "Öğretmen bulunamadı." },
        { status: 404 },
      );
    }

    const taken = await findUserConflicts({ username, email });
    if (Object.keys(taken).length) return conflictResponse(taken);

    const teacher = await prisma.user.create({
      omit: OMIT_PASSWORD,
      data: {
        name,
        username,
        email,
        password: password,
        role: role,
        address,
        ...(role === "TEACHER"
          ? {
              Teacher: {
                create: {
                  active,
                  subscriber: {
                    connect: { id: subscriberId },
                  },
                },
              },
            }
          : {}),
      },
      include: {
        Student: true,
        Subscriber: true,
      },
    });

    return NextResponse.json(teacher, { status: 200 });
  } catch (err) {
    return saveErrorResponse(err);
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAuth(["ADMIN", "SUBSCRIBER"]);
  if (auth.error) return auth.error;

  const json = await readJson(req);
  if (json.error) return json.error;
  const parsedId = requireId(json.body.id);
  if (parsedId.error) return parsedId.error;
  const { id } = parsedId;
  if (!(await isOwned(auth.user, "teacher", id))) return forbidden();

  const teacher = await prisma.teacher.findUnique({
    where: { id },
    select: { userId: true },
  });
  if (!teacher) {
    return NextResponse.json({ error: "Öğretmen bulunamadı." }, { status: 404 });
  }

  try {
    // Delete the login itself: it cascades to Teacher, and the teacher's
    // classes are kept without a teacher. Deleting only the Teacher row
    // would leave a TEACHER account that can still sign in.
    await prisma.user.delete({ where: { id: teacher.userId } });
    return NextResponse.json({}, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Öğretmen silinemedi. Lütfen tekrar deneyin." },
      { status: 500 },
    );
  }
}
