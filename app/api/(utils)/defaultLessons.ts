import { Prisma } from "@prisma/client";
import prisma from "@/prisma/prisma";
import { lessonData } from "@/app/(student)/ogrenci/(utils)/constants/constants";

type Client = Prisma.TransactionClient | typeof prisma;

export type LessonTemplate = {
  title: string;
  description?: string | null;
  order: number;
  isLocked: boolean;
  LessonExercise: {
    title: string | null;
    pathName: string;
    minDuration: number;
    config?: Prisma.InputJsonValue;
  }[];
}[];

/**
 * Ids of the default course lessons: for each lesson order, the oldest
 * lesson without a student. `studentId: null` alone isn't enough, since each
 * seed run adds another copy of the 40 lessons (and older deletes left
 * students' lessons behind). The admin Dersler page edits these, staff
 * preview them, and new students get a copy.
 *
 * Empty unless the set is a whole course: every order of `lessonData`
 * present and no exercise done (a done exercise means the rows are a
 * deleted student's leftovers, not the seeded defaults). New students then
 * get the `lessonData` constant instead.
 */
export const getDefaultLessonIds = async (client: Client = prisma) => {
  const lessons = await client.lesson.findMany({
    where: { studentId: null },
    orderBy: { id: "asc" },
    select: { id: true, order: true },
  });
  const byOrder = new Map<number, number>();
  for (const lesson of lessons) {
    if (!byOrder.has(lesson.order)) byOrder.set(lesson.order, lesson.id);
  }
  const complete = lessonData.every((lesson) => byOrder.has(lesson.order));
  if (!complete) return [];

  const ids = lessonData.map((lesson) => byOrder.get(lesson.order)!);
  const done = await client.lessonExercise.count({
    where: { lessonId: { in: ids }, isDone: true },
  });
  return done > 0 ? [] : ids;
};

/**
 * The lessons a new student gets: the default lessons, exercises in their
 * id order. Only the first lesson starts unlocked, whatever the default rows
 * say. Falls back to the `lessonData` constant when the database has no
 * whole default course (see `getDefaultLessonIds`), e.g. before seeding.
 */
export const getDefaultLessonTemplate = async (
  client: Client = prisma,
): Promise<LessonTemplate> => {
  const ids = await getDefaultLessonIds(client);
  if (ids.length === 0) return lessonData as LessonTemplate;

  const lessons = await client.lesson.findMany({
    where: { id: { in: ids } },
    orderBy: { order: "asc" },
    select: {
      title: true,
      description: true,
      order: true,
      LessonExercise: {
        orderBy: { id: "asc" },
        select: { title: true, pathName: true, minDuration: true, config: true },
      },
    },
  });

  return lessons.map((lesson, index) => ({
    ...lesson,
    isLocked: index > 0,
    LessonExercise: lesson.LessonExercise.map(({ config, ...exercise }) => ({
      ...exercise,
      ...(config != null ? { config: config as Prisma.InputJsonValue } : {}),
    })),
  }));
};
