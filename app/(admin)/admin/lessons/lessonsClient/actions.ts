"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import prisma from "@/prisma/prisma";
import { requireAuth } from "@/app/(auth)/api/auth/apiAuth";
import { getLessonExerciseCatalog } from "../../(utils)/lib/dataRequest";
import { getDefaultLessonIds } from "@/app/api/(utils)/defaultLessons";
import {
  LessonExerciseDraft,
  MIN_DURATION_MAX_SEC,
  MIN_DURATION_MIN_SEC,
  sanitizeLessonConfig,
} from "../../(utils)/constants/lessonConfig";

const MAX_EXERCISES = 30;

type Input = {
  lessonId: number;
  exercises: { pathName: string; minDuration: number; config: unknown }[];
};

type Result =
  | { success: true; message: string; exercises: LessonExerciseDraft[] }
  | { success: false; message: string };

/**
 * Saves a default lesson's exercises (order, minimum time, settings),
 * rewriting its rows by position (no student progress points at a default
 * lesson). Titles and paths come
 * from the lesson itself or the exercise catalogue, never from the client.
 * Only new students get the change (see `getDefaultLessonTemplate`).
 */
export async function updateDefaultLesson({
  lessonId,
  exercises,
}: Input): Promise<Result> {
  // Default lessons are global. Middleware lets SUBSCRIBER/TEACHER into
  // /admin, so the action checks the role itself.
  const auth = await requireAuth(["ADMIN"]);
  if (auth.error) return { success: false, message: "Yetkisiz erişim." };

  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    return { success: false, message: "Geçersiz ders." };
  }
  if (!Array.isArray(exercises) || exercises.length === 0) {
    return { success: false, message: "Derste en az bir egzersiz olmalı." };
  }
  if (exercises.length > MAX_EXERCISES) {
    return {
      success: false,
      message: `Bir derste en fazla ${MAX_EXERCISES} egzersiz olabilir.`,
    };
  }

  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        studentId: true,
        LessonExercise: { select: { pathName: true, title: true } },
      },
    });
    if (!lesson) return { success: false, message: "Ders bulunamadı." };
    if (
      lesson.studentId !== null ||
      !(await getDefaultLessonIds()).includes(lessonId)
    ) {
      return {
        success: false,
        message: "Yalnızca varsayılan dersler düzenlenebilir.",
      };
    }

    const catalog = await getLessonExerciseCatalog();
    const titleOf = (pathName: string) =>
      lesson.LessonExercise.find((e) => e.pathName === pathName)?.title ??
      catalog.find((item) => item.pathName === pathName)?.title;

    const rows: LessonExerciseDraft[] = [];
    for (const item of exercises) {
      const pathName = typeof item?.pathName === "string" ? item.pathName : "";
      const title = pathName ? titleOf(pathName) : undefined;
      if (!title) {
        return { success: false, message: "Geçersiz egzersiz seçildi." };
      }
      const minDuration = Number(item.minDuration);
      if (
        !Number.isInteger(minDuration) ||
        minDuration < MIN_DURATION_MIN_SEC ||
        minDuration > MIN_DURATION_MAX_SEC
      ) {
        return {
          success: false,
          message: `${title.trim()}: süre ${MIN_DURATION_MIN_SEC / 60}–${
            MIN_DURATION_MAX_SEC / 60
          } dakika arasında olmalı.`,
        };
      }
      rows.push({
        pathName,
        title,
        minDuration,
        config: sanitizeLessonConfig(pathName, item.config),
      });
    }

    // Exercises show in id order, so the rows are written by position: the
    // lesson's existing rows (oldest first) take the new list in order, extra
    // exercises are added after them (higher ids), and leftover rows are
    // deleted. Ids stay put, so open staff previews (`?q=<id>`) keep working.
    await prisma.$transaction(async (tx) => {
      const existing = await tx.lessonExercise.findMany({
        where: { lessonId },
        orderBy: { id: "asc" },
        select: { id: true },
      });
      const data = rows.map((row) => ({
        title: row.title,
        pathName: row.pathName,
        minDuration: row.minDuration,
        config: row.config ?? Prisma.DbNull,
      }));
      for (const [index, { id }] of existing.slice(0, data.length).entries()) {
        await tx.lessonExercise.update({ where: { id }, data: data[index] });
      }
      if (data.length > existing.length) {
        await tx.lessonExercise.createMany({
          data: data.slice(existing.length).map((row) => ({ ...row, lessonId })),
        });
      }
      if (existing.length > data.length) {
        await tx.lessonExercise.deleteMany({
          where: { id: { in: existing.slice(data.length).map((e) => e.id) } },
        });
      }
    });

    revalidatePath("/admin/lessons");

    return { success: true, message: "Ders kaydedildi.", exercises: rows };
  } catch (error) {
    console.error("Failed to update default lesson:", error);
    return { success: false, message: "Ders kaydedilemedi." };
  }
}

