"use client";

import { useEffect, useRef, useState } from "react";
import { useMenu } from "@/app/(ogrenci)/ogrenci/(utils)/providers/menuProvider";
import RenderExercise from "@/app/(ogrenci)/ogrenci/(utils)/components/exercises";
import { ExerciseDescription } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import {
  getFullPathFromSlug,
  isValidPathname,
} from "@/app/(ogrenci)/ogrenci/(utils)/helpers/helpers";
import NotFound from "@/app/(ogrenci)/ogrenci/not-found";
import ControlPanelGuide from "@/app/(ogrenci)/ogrenci/(utils)/components/controlPanel/controlPanelGuide/controlPanelGuide";
import ControlPanelGuideSelectNew from "@/app/(ogrenci)/ogrenci/(utils)/components/controlPanel/controlPanelGuide/controlPanelGuideSelectNew";
import Whiteboard from "../../whiteboard/whiteboard";
import { fetchData } from "../../../lib/fetchData/fetchData";
import { useLessonSave } from "../lessonSave/useLessonSave";
import type { Session } from "next-auth";
import type { ControlData } from "../../controlPanel/controlBuilder/types";

type LessonExerciseClientType = {
  lessonConfigData?: any;
  /** Lesson settings for this exercise (getLessonExerciseData). */
  exerciseControls?: Partial<ControlData> | null;
  session?: Session | null;
  pathname?: string;
};

export default function LessonExerciseClient({
  session,
  pathname = "",
  lessonConfigData,
  exerciseControls,
}: LessonExerciseClientType) {
  const { menuItems } = useMenu();
  const [pause, setPause] = useState(false);
  const [isContinueWithNewExercise, setContinueWithNewExercise] =
    useState(false);
  // Remaining lesson time, read only when an article finishes. A ref so the
  // per-second tick doesn't re-render this client and the exercise.
  const countDownDurationRef = useRef(0);
  const [controlData, setControlData] = useState<ControlData>({
    font: "16",
    level: 1,
    type: 1,
    wordsPerFrame: 1,
    objectIcon: 1,
    // Satır boyu starts at 2: there are no 1-letter words to show.
    letterCount: 2,
    distance: 1,
    difficultyLevel: 1,
    wordList: [] as string[],
    categorySelect: "",
    articleSelect: "",
    selectedData: null,
    resultDisplay: {
      right: 0,
      wrong: 0,
      net: 0,
    },
    ...exerciseControls,
  });

  const fullPath = getFullPathFromSlug(pathname, menuItems);

  const isPrimaryStudent =
    session?.user?.student?.studyGroup?.includes("ILKOKUL") ||
    session?.user?.student?.studyGroup?.includes("DISLEKSI");

  const isArticleSelectReq =
    fullPath?.includes("/metin-egzersizleri") ||
    fullPath?.includes("/okuma-anlama-testleri");

  const isLevelUp = pathname === "seviye-yukselt";
  const isTextReading = pathname?.includes("-okuma");

  // Lesson flow (timers, lesson finish) applies to staff previews too; only
  // students record attempts and lesson progress.
  const isLesson = !!(lessonConfigData?.id && lessonConfigData?.lessonId);
  const canRecord =
    session?.user?.role === "STUDENT" && !!session?.user?.student?.id;

  useEffect(() => {
    if (typeof window === "undefined") return;
    setControlData((prev) => ({
      ...prev,
      font: localStorage?.getItem("font") || "16",
    }));
  }, []);

  const { save: saveProgress, saveErrorPopup } = useLessonSave({
    id: lessonConfigData?.id,
    lessonId: lessonConfigData?.lessonId,
    enabled: isLesson && canRecord,
  });

  if (!isValidPathname(pathname, menuItems)) {
    return <NotFound />;
  }

  const onFinishTest = async (
    val: {
      wpm: number;
      correct: number;
      counter: number;
      variant: string;
      wpf: number;
      durationSec: number;
    } | null,
  ) => {
    if (!val) {
      setPause(true);
      return;
    }

    //For Kelime Exercise Seviye Yükselt
    if (isLevelUp) {
      if (!canRecord) {
        setPause(true);
        return;
      }
      const { wpm, wpf, correct, durationSec, variant } = val;
      try {
        await fetchData({
          apiPath: "/api/attempts",
          method: "POST",
          payload: {
            wpm,
            wpf,
            correct,
            durationSec,
            variant,
            studentId: session?.user?.student?.id,
          },
        });
      } catch (error) {
        console.error(error);
        setPause(true);
        return;
      }
      // The server only marks a test done once its attempt is saved.
      if (isLesson) await saveProgress();
      return;
    }

    //For Metin Exercise
    if (isTextReading) {
      setContinueWithNewExercise(false);
      if (
        lessonConfigData?.id &&
        val &&
        val?.counter > 0 &&
        countDownDurationRef.current > 0
      ) {
        setContinueWithNewExercise(true);
      }
      setPause(true);
      return;
    }

    setPause(true);
  };

  return (
    <>
      <Whiteboard
        pause={pause}
        onPause={(val) => setPause(val)}
        controlData={controlData}
        setControlData={setControlData}
        lessonData={{ ...lessonConfigData, pathname }}
        saveProgress={saveProgress}
        countDownDuration={(v: number) => {
          countDownDurationRef.current = v;
        }}
        isArticleSelectReq={isArticleSelectReq}
        description={
          isContinueWithNewExercise ? (
            <ControlPanelGuideSelectNew />
          ) : (
            <ControlPanelGuide data={ExerciseDescription[pathname]} />
          )
        }
      >
        <RenderExercise
          pause={pause}
          pathname={pathname}
          controls={controlData}
          setControlData={setControlData}
          onFinishTest={onFinishTest}
          isLesson={isLesson}
          saveProgress={saveProgress}
          article={controlData.selectedData}
          isPrimaryStudent={isPrimaryStudent}
          className={isPrimaryStudent ? " font-tttkb " : "font-verdana"}
        />
      </Whiteboard>
      {saveErrorPopup}
    </>
  );
}
