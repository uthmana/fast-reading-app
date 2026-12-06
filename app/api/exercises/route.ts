import { NextRequest, NextResponse } from "next/server";
import { prismaErrorResponse } from "@/app/api/(utils)/errorResponse";
import prisma from "@/prisma/prisma";
import { requireAuth } from "@/app/(auth)/api/auth/apiAuth";
import { parseId } from "../(utils)/request";

export async function GET(req: NextRequest) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(req.url);
  const idsParam = searchParams.get("ids");
  let ids: string[] = [];
  try {
    if (idsParam) {
      ids = idsParam.split(",").map((id) => id.trim());
      const exerciseIds = ids.map(parseId);
      if (!ids.length || ids.length > 100 || exerciseIds.includes(null)) {
        return NextResponse.json(
          { error: "Geçersiz egzersiz listesi." },
          { status: 400 },
        );
      }

      const exercises = await prisma.exercise.findMany({
        where: {
          id: { in: exerciseIds as number[] },
        },
      });
      return NextResponse.json(exercises, { status: 200 });
    }

    const exercises = await prisma.exercise.findMany();
    return NextResponse.json(exercises, { status: 200 });
  } catch (e) {
    console.error("Prisma Error:", e);
    return prismaErrorResponse(e);
  }
}
