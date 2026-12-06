import { NextRequest, NextResponse } from "next/server";
import { prismaErrorResponse } from "@/app/api/(utils)/errorResponse";
import prisma from "@/prisma/prisma";
import {
  OMIT_PASSWORD,
  STAFF,
  isAdmin,
  isStudent,
  requireAuth,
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
  optionalId,
  parseId,
  readJson,
  requireId,
  text,
} from "../(utils)/request";

/** A non-negative number (whole when `int`); undefined when not sent, null when invalid. */
const parseAmount = (v: unknown, int: boolean) =>
  v === undefined || v === null || v === ""
    ? undefined
    : typeof v === "number" &&
        Number.isFinite(v) &&
        v >= 0 &&
        (!int || Number.isSafeInteger(v))
      ? v
      : null;

const userInclude = {
  Student: { include: { attempts: true } },
  Subscriber: true,
} as const;

/** Roles this route may create or edit. */
const USER_ROLES: unknown[] = ["ADMIN", "SUBSCRIBER"];

const notFound = () =>
  NextResponse.json({ error: "Kullanıcı bulunamadı" }, { status: 404 });

export async function GET(req: NextRequest) {
  const auth = await requireAuth([...STAFF, "STUDENT"]);
  if (auth.error) return auth.error;
  const { user: me } = auth;
  const myId = Number(me.id);

  try {
    // Students can only ever read their own user record (used by the login
    // check and the student pages), regardless of the query params.
    if (isStudent(me)) {
      const user = await prisma.user.findUnique({
        where: { id: myId },
        omit: OMIT_PASSWORD,
        include: userInclude,
      });
      return user ? NextResponse.json(user, { status: 200 }) : notFound();
    }

    const { searchParams } = new URL(req.url);
    const username = searchParams.get("username");
    // Only single-identifier lookups (the post-login check in LoginClient).
    const parsed = parseFilter(searchParams.get("where"), {
      username: "string",
      email: "string",
      tcId: "string",
    });
    if (parsed.error) return parsed.error;
    const where = parsed.filter;
    if (where && Object.keys(where).length !== 1) {
      return NextResponse.json(
        { error: "Invalid 'where' parameter" },
        { status: 400 },
      );
    }

    // Non-admin staff: themselves plus users belonging to their subscriber
    // (directly, as a student, or as a teacher).
    const scope = isAdmin(me)
      ? undefined
      : {
          OR: [
            { id: myId },
            ...(me.subscriberId
              ? [
                  { subscriberId: me.subscriberId },
                  { Student: { subscriberId: me.subscriberId } },
                  { Teacher: { subscriberId: me.subscriberId } },
                ]
              : []),
          ],
        };
    const scoped = (w?: Record<string, any>) =>
      w && scope ? { AND: [w, scope] } : (w ?? scope);

    if (username || where) {
      const filter = scoped(username ? { username } : where);
      const user = await prisma.user.findFirst({
        where: filter,
        omit: OMIT_PASSWORD,
        include: userInclude,
      });
      return user ? NextResponse.json(user, { status: 200 }) : notFound();
    }

    const users = await prisma.user.findMany({
      where: scoped(),
      orderBy: { createdAt: "desc" },
      omit: OMIT_PASSWORD,
      include: { Subscriber: true },
    });

    return NextResponse.json(users, { status: 200 });
  } catch (e) {
    console.error("Prisma Error:", e);
    return prismaErrorResponse(e);
  }
}

export async function POST(req: Request) {
  // Creating/editing users (incl. ADMIN/SUBSCRIBER accounts) is admin-only;
  // see authPermissions.users.
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const json = await readJson(req);
  if (json.error) return json.error;
  const { body } = json;
  const parsedId = optionalId(body.id);
  if (parsedId.error) return parsedId.error;
  const { id } = parsedId;
  const regno = parseId(body.regno);
  const name = text(body.name);
  const username = text(body.username);
  const password = text(body.password);
  const role = text(body.role);
  const active = bool(body.active);
  const subscriberId = parseId(body.subscriberId) ?? undefined;
  const credit = parseAmount(body.credit, true);
  const price = parseAmount(body.price, false);
  if (credit === null || price === null) {
    return NextResponse.json(
      { error: "Kredi ve fiyat sıfır veya daha büyük bir sayı olmalıdır." },
      { status: 400 },
    );
  }
  // Unique columns: a blank optional e-mail or TC no is stored as null.
  const email = blankToNull(body.email);
  const tcId = blankToNull(body.tcId);
  if (!name || !username || !password || !role) {
    return NextResponse.json(
      { error: "Girdiğiniz bilgi hatalıdır" },
      { status: 400 },
    );
  }
  // Teachers and students have their own forms and routes, which also
  // create their Teacher/Student rows.
  if (!USER_ROLES.includes(role) || (role !== "ADMIN" && role !== "SUBSCRIBER")) {
    return NextResponse.json({ error: "Geçersiz rol." }, { status: 400 });
  }

  try {
    if (id) {
      const userExit = await prisma.user.findUnique({
        where: { id },
      });
      if (userExit) {
        // Name every value another user already has, before writing.
        const taken = await findUserConflicts(
          { username, email, tcId },
          userExit.id,
        );
        if (Object.keys(taken).length) return conflictResponse(taken);

        const pwd =
          userExit.password !== password ? password : userExit.password;

        const user = await prisma.user.update({
          where: { id },
          omit: OMIT_PASSWORD,
          data: {
            name,
            username,
            tcId,
            email,
            password: pwd,
            role: role,
            active,
            ...(role === "SUBSCRIBER"
              ? {
                  Subscriber: {
                    update: {
                      where: { id: subscriberId },
                      data: {
                        credit,
                        price,
                      },
                    },
                  },
                }
              : {}),
          },
        });
        return NextResponse.json(user, { status: 200 });
      }
      return notFound();
    }

    const taken = await findUserConflicts({ username, email, tcId });
    if (Object.keys(taken).length) return conflictResponse(taken);

    const user = await prisma.user.create({
      omit: OMIT_PASSWORD,
      data: {
        name,
        username,
        tcId,
        email,
        password: password,
        role: role,
        ...(role === "SUBSCRIBER"
          ? {
              Subscriber: {
                create: {
                  ...(credit ? { credit } : {}),
                  ...(price ? { price } : {}),
                },
              },
            }
          : {}),
      },
    });

    if (regno) {
      await prisma.registration.update({
        where: { id: regno },
        data: {
          isProcessed: true,
        },
      });
    }

    return NextResponse.json(user, { status: 201 });
  } catch (err) {
    return saveErrorResponse(err);
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return auth.error;

  const json = await readJson(req);
  if (json.error) return json.error;
  const parsedId = requireId(json.body.id);
  if (parsedId.error) return parsedId.error;
  const { id } = parsedId;

  const target = await prisma.user.findUnique({
    where: { id },
    select: { Student: { select: { id: true } } },
  });
  if (!target) return notFound();

  try {
    // A student also has results and lessons that don't cascade.
    if (target.Student) {
      const studentId = target.Student.id;
      await prisma.$transaction((tx) => deleteStudentRecords(tx, [studentId]));
    } else {
      await prisma.user.delete({ where: { id } });
    }
    return NextResponse.json({}, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Kullanıcı silinemedi. Lütfen tekrar deneyin." },
      { status: 500 },
    );
  }
}
