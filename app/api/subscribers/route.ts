import { NextRequest, NextResponse } from "next/server";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";
import prisma from "@/prisma/prisma";
import {
  OMIT_PASSWORD,
  STAFF,
  parseWhere,
  requireAuth,
  scopeWhere,
} from "@/app/(auth)/api/auth/apiAuth";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAuth(STAFF);
  if (auth.error) return auth.error;
  const { user } = auth;

  try {
    const { searchParams } = new URL(req.url);
    const where = parseWhere(searchParams.get("where"));
    if (where === null) {
      return NextResponse.json(
        { error: "Invalid 'where' parameter" },
        { status: 400 },
      );
    }

    // Non-admins can only see their own subscriber record.
    const scopedWhere = scopeWhere(user, where, "id");
    const query = {
      where: scopedWhere,
      orderBy: { createdAt: "desc" as const },
      include: { users: { omit: OMIT_PASSWORD } },
    };

    if (where) {
      const subscriber = await prisma.subscriber.findFirst(query);
      return NextResponse.json(subscriber, { status: 200 });
    }

    const subscribers = await prisma.subscriber.findMany(query);

    return NextResponse.json(subscribers, { status: 200 });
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
