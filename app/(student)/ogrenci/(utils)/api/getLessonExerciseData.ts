import prisma from "@/prisma/prisma";
import { speedMap } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import {
  isAdmin,
  isStudent,
  sessionStudentId,
  teacherOwnsStudent,
  type AuthUser,
} from "@/app/(auth)/api/auth/apiAuth";

type ConfigEntry = { group: string; level?: number; [key: string]: unknown };

// Lesson configs only cover the original study groups. Newer groups use the
// closest one, so their lessons don't run without settings.
const FALLBACK_GROUP: Record<string, string> = {
  YETISKIN: "GENEL",
  TIP: "UNIVERSITE",
  IELTS: "UNIVERSITE",
  LGS_HAZIRLIK: "ORTAOKUL",
};

/** Config entry for the study group, its fallback, or else the first entry. */
const pickConfig = (config: ConfigEntry[], studyGroup?: string) => {
  const byGroup = (group?: string) =>
    group ? config.find((item) => item.group === group) : undefined;
  return (
    byGroup(studyGroup) ??
    byGroup(studyGroup ? FALLBACK_GROUP[studyGroup] : undefined) ??
    config[0]
  );
};

/**
 * Whether `user` may open a lesson belonging to this student, with the same
 * rules as the API: students only their own, ADMIN all, SUBSCRIBER its own
 * tenant, TEACHER students in its classes.
 */
const canOpenLesson = async (
  user: AuthUser | undefined,
  owner: { id: number; subscriberId: number | null } | null | undefined,
) => {
  if (!user || !owner) return false;
  if (isStudent(user)) return sessionStudentId(user) === owner.id;
  if (isAdmin(user)) return true;
  if (user.role !== "SUBSCRIBER" && user.role !== "TEACHER") return false;
  if (!user.subscriberId || owner.subscriberId !== Number(user.subscriberId)) {
    return false;
  }
  return teacherOwnsStudent(user, owner.id);
};

type Props = {
  lessonExerciseId: string;
  /** The page's exercise slug; the lesson exercise must be this exercise. */
  slug: string;
  user?: AuthUser;
};

/**
 * Lesson settings for `?q=<lessonExerciseId>`. Returns nulls (the page then
 * runs as a free exercise: no timer, nothing saved) when the id is invalid,
 * belongs to another exercise, or the caller doesn't own the lesson.
 */
export const getLessonExerciseData = async ({
  lessonExerciseId,
  slug,
  user,
}: Props) => {
  let lessonConfigData = null;
  let exerciseControls = null;

  const id = Number(lessonExerciseId);

  if (!Number.isInteger(id) || id <= 0) {
    return { lessonConfigData, exerciseControls };
  }

  try {
    const lessonData = await prisma.lessonExercise.findUnique({
      where: { id },
      include: {
        lesson: {
          select: {
            isLocked: true,
            student: { select: { id: true, subscriberId: true } },
          },
        },
      },
    });
    if (!lessonData) return { lessonConfigData, exerciseControls };

    const { config, lesson, ...rest } = lessonData;

    // pathName is "/<category>/<slug>"; slugs are unique across categories.
    const isThisExercise = rest.pathName.split("/").pop() === slug;
    if (!isThisExercise || !(await canOpenLesson(user, lesson?.student))) {
      return { lessonConfigData, exerciseControls };
    }
    // A student's locked lesson opens as a free exercise (the lesson list
    // hides its links; this covers a typed URL).
    if (user && isStudent(user) && lesson?.isLocked) {
      return { lessonConfigData, exerciseControls };
    }

    // Opening time for PUT /api/lessonExercises, which refuses to mark the
    // exercise done before minDuration has passed. updatedAt holds it (no
    // schema change); only the owning student's visit counts.
    if (user && isStudent(user) && !rest.isDone) {
      try {
        const openedAt = new Date();
        await prisma.lessonExercise.update({
          where: { id },
          data: { updatedAt: openedAt },
        });
        rest.updatedAt = openedAt;
      } catch (error) {
        console.error(error);
      }
    }

    if (Array.isArray(config) && config.length > 0) {
      // Staff have no study group: preview with the first config entry.
      const { group: _group, ...currentControl } = pickConfig(
        config as ConfigEntry[],
        user?.student?.studyGroup,
      );
      const speedKey = Object.keys(speedMap).find(
        (key) => speedMap[Number(key)] === currentControl.level,
      );
      // Other settings (distance, letterCount, type…) are used as stored.
      // Drop an unknown speed so the exercise keeps its default level
      // instead of running with no delay.
      const { level: _level, ...settings } = currentControl;
      exerciseControls = speedKey
        ? { ...settings, level: Number(speedKey) }
        : settings;
    }

    lessonConfigData = rest;

    return {
      lessonConfigData,
      exerciseControls,
    };
  } catch (error) {
    console.error(error);
    return { lessonConfigData, exerciseControls };
  }
};
