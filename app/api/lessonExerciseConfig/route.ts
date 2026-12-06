import { NextRequest, NextResponse } from "next/server";
import { prismaErrorResponse } from "@/app/api/(utils)/errorResponse";
import prisma from "@/prisma/prisma";
import {
  STAFF,
  isAdmin,
  requireAuth,
  sessionTeacherId,
} from "@/app/(auth)/api/auth/apiAuth";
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

  // Non-admin staff only see lesson exercises of their subscriber's students;
  // teachers only those of students in their own classes.
  const myTeacherId = await sessionTeacherId(user);
  const scopedWhere = isAdmin(user)
    ? undefined
    : {
        lesson: {
          student: {
            subscriberId: user.subscriberId ?? -1,
            ...(myTeacherId !== undefined
              ? { class: { teacherId: myTeacherId } }
              : {}),
          },
        },
      };

  try {
    const lessonExercises = await prisma.lessonExercise.findMany({
      where: scopedWhere,
    });
    return NextResponse.json(lessonExercises, { status: 200 });
  } catch (e) {
    console.error("Prisma Error:", e);
    return prismaErrorResponse(e);
  }
}
