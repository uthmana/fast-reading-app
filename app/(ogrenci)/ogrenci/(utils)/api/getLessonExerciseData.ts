import prisma from "@/prisma/prisma";
import { speedMap } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";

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

type Props = {
  studyGroup: string;
  lessonExerciseId: string;
};

export const getLessonExerciseData = async ({
  lessonExerciseId,
  studyGroup,
}: Props) => {
  let lessonConfigData = null;
  let exerciseControls = null;

  const id = Number(lessonExerciseId);

  if (!Number.isInteger(id) || id <= 0) {
    return { lessonConfigData, exerciseControls };
  }

  try {
    if (lessonExerciseId) {
      const lessonData = await prisma.lessonExercise.findUnique({
        where: {
          id: parseInt(lessonExerciseId),
        },
      });
      const { config, ...rest } = lessonData as any;

      if (Array.isArray(config) && config.length > 0) {
        // Staff have no study group: preview with the first config entry.
        const { group: _group, ...currentControl } = pickConfig(
          config,
          studyGroup,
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

      if (rest) {
        lessonConfigData = rest;
      }
    }

    return {
      lessonConfigData,
      exerciseControls,
    };
  } catch (error) {
    console.log(error);
    return { lessonConfigData, exerciseControls };
  }
};
