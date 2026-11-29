import { NextRequest, NextResponse } from "next/server";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
import prisma from "@/prisma/prisma";
import { STAFF, isAdmin, requireAuth } from "@/app/(auth)/api/auth/apiAuth";
import { parseFilter } from "../(utils)/queryFilter";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;
  const { user } = auth;

  const { searchParams } = new URL(req.url);
  // No client filters these by `where`; reject it rather than build raw
  // Prisma filters from the URL.
  const parsed = parseFilter(searchParams.get("where"), {});
  if (parsed.error) return parsed.error;

  // Non-admin staff only see lesson exercises of their subscriber's students.
  const scopedWhere = isAdmin(user)
    ? undefined
    : { lesson: { student: { subscriberId: user.subscriberId ?? -1 } } };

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
