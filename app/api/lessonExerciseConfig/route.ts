import { NextRequest, NextResponse } from "next/server";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
import prisma from "@/prisma/prisma";
import { STAFF, isAdmin, parseWhere, requireAuth } from "@/app/(auth)/api/auth/apiAuth";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(req.url);
  const where = parseWhere(searchParams.get("where"));
  if (where === null) {
    return NextResponse.json(
      { error: "Invalid 'where' parameter" },
      { status: 400 },
    );
  }

  // Non-admin staff only see lesson exercises of their subscriber's students.
  const scope = isAdmin(user)
    ? undefined
    : { lesson: { student: { subscriberId: user.subscriberId ?? -1 } } };
  const scopedWhere =
    where && scope ? { AND: [where, scope] } : (where ?? scope);

  try {
    const lessonExercises = await prisma.lessonExercise.findMany({
      where: scopedWhere,
    });
    return NextResponse.json(lessonExercises, { status: 200 });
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
