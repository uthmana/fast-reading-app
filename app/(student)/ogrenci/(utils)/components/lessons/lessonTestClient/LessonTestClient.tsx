"use client";

import {
  getFullPathFromSlug,
  isValidPathname,
} from "@/app/(student)/ogrenci/(utils)/helpers/helpers";
import { useEffect, useState } from "react";
import { countWords } from "@/app/(student)/ogrenci/(utils)/helpers/readingTest";
import type { Session } from "next-auth";
import { ExerciseDescription } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import { useMenu } from "@/app/(student)/ogrenci/(utils)/providers/menuProvider";
import FastReadingTest, {
  type TestSubmission,
} from "../../exercises/fastReadingTest/fastReadingTest";
import type { TestScore } from "../../exercises/fastReadingTest/testResultPanel";
import { createReadingStatusStore } from "../../controlPanel/controlBuilder/readingStatusStore";
import type { ControlData } from "../../controlPanel/controlBuilder/types";
import NotFound from "@/app/(student)/ogrenci/not-found";
import { fetchData } from "../../../lib/fetchData/fetchData";
import { useLessonSave } from "../lessonSave/useLessonSave";
import ControlPanelGuide from "@/app/(student)/ogrenci/(utils)/components/controlPanel/controlPanelGuide/controlPanelGuide";
import Whiteboard from "@/app/(student)/ogrenci/(utils)/components/whiteboard/whiteboard";

type LessonTestClientType = {
  lessonConfigData?: any;
  /** Lesson settings for this test (getLessonExerciseData). */
  exerciseControls?: Partial<ControlData> | null;
  session?: Session | null;
  pathname?: string;
  introTest?: string;
  testArticle?: {
    id: number;
    title?: string;
    description: string;
    tests?: any;
  } | null;
};

export default function LessonTestClient({
  session,
  pathname = "",
  introTest,
  testArticle,
  lessonConfigData,
  exerciseControls,
}: LessonTestClientType) {
  const { menuItems } = useMenu();
  const [pause, setPause] = useState(false);
  const [stopPlaying, setStopPlaying] = useState(false);
  const [isReadingTestPause, setIsReadingTestPause] = useState(false);
  const [introCompleted, setIntroCompleted] = useState(false);
  const [questions, setQuestions] = useState(testArticle?.tests ?? ([] as any));
  // Live stats: a store, so the per-second update doesn't re-render the board.
  const [readingStatus] = useState(createReadingStatusStore);

  const [controlData, setControlData] = useState<ControlData>({
    font: "16",
    level: 1,
    wordsPerFrame: 2,
    objectIcon: 1,
    categorySelect: "",
    articleSelect: "",
    selectedData: testArticle ?? null,
    ...(exerciseControls ? exerciseControls : {}),
  });

  const isPrimaryStudent =
    session?.user?.student?.studyGroup?.includes("ILKOKUL") ||
    session?.user?.student?.studyGroup?.includes("DISLEKSI");

  const fullPath = getFullPathFromSlug(pathname, menuItems);

  const isArticleSelectReq =
    fullPath?.includes("/metin-egzersizleri") ||
    fullPath?.includes("/okuma-anlama-testleri");

  // Lesson flow (timers, lesson finish) applies to staff previews too; only
  // students record attempts and lesson progress.
  const isLesson = !!(lessonConfigData?.id && lessonConfigData?.lessonId);
  const canRecord =
    session?.user?.role === "STUDENT" && !!session?.user?.student?.id;

  const testVariant = {
    "hizli-okuma-testi": "FASTREADING",
    "anlama-testi": "UNDERSTANDING",
  } as const;

  const variant = testVariant[pathname as keyof typeof testVariant];

  useEffect(() => {
    if (typeof window === "undefined") return;
    setControlData((prev) => ({
      ...prev,
      font: localStorage.getItem("font") || "16",
    }));
  }, []);

  useEffect(() => {
    if (!controlData.selectedData) return;
    setQuestions(controlData.selectedData?.tests);
  }, [controlData.selectedData, setQuestions]);

  // Show the chosen article's word count before the test starts (the test
  // itself only mounts once the student presses Başla). Count what Başla
  // will read: the picked article, or the preloaded one when no pick is
  // required (when a pick is required, the preloaded one is never read).
  const pickedText =
    !isArticleSelectReq || controlData.articleSelect
      ? controlData.selectedData?.description || ""
      : "";
  useEffect(() => {
    readingStatus.set({ counter: 0, totalWords: countWords(pickedText), wpm: 0 });
  }, [pickedText, readingStatus]);

  const { save: saveProgress, saveErrorPopup } = useLessonSave({
    id: lessonConfigData?.id,
    lessonId: lessonConfigData?.lessonId,
    enabled: isLesson && canRecord,
  });

  if (!isValidPathname(pathname, menuItems)) {
    return <NotFound />;
  }

  const postAttempt = (payload: Record<string, unknown>) =>
    fetchData({ apiPath: "/api/attempts", method: "POST", payload });

  // The server scores the test from the article and the answers and returns
  // the saved attempt (or, for staff, a preview that isn't saved).
  const onFinishTest = async (
    val: TestSubmission | null,
  ): Promise<TestScore | null> => {
    setStopPlaying(false);
    setIsReadingTestPause(false);
    if (!val) {
      setStopPlaying(true);
      return null;
    }

    const { variant, articleId, durationSec, answers } = val;
    const attempt = { variant, articleId, durationSec, answers };

    // Staff preview: same finish as a student, nothing recorded.
    if (!canRecord) {
      try {
        const score = await postAttempt({ ...attempt, preview: true });
        return { wpm: score.wpm, correct: score.correct };
      } catch (error) {
        console.error(error);
        return null;
      } finally {
        setPause(true);
      }
    }

    try {
      const introPart = introTest ? parseInt(introTest) : NaN;
      if (introTest && (isNaN(introPart) || introPart < 1 || introPart > 3)) {
        throw new Error("Invalid introTest parameter");
      }

      if (introTest) {
        await postAttempt(attempt);
        await postAttempt({ ...attempt, variant: "FASTREADING" });

        // The server only moves the intro test one part forward, whatever
        // part the URL names.
        const res = await fetchData({
          apiPath: "/api/students",
          method: "PUT",
          payload: { introTestTaken: introPart },
        });
        if (res && res.introTestTaken < 3) {
          setPause(true);
          window.location.href = `/ogrenci/okuma-anlama-testleri/anlama-testi?introtest=${
            res.introTestTaken + 1
          }`;
        } else if (res && res.introTestTaken >= 3) {
          // The board shows the "Tebrikler" panel with a link to Dersler.
          setIntroCompleted(true);
        }
        return null;
      }

      const saved = await postAttempt(attempt);
      setPause(true);
      return { wpm: saved.wpm, correct: saved.correct ?? 0 };
    } catch (error) {
      console.error(error);
      setPause(true);
      return null;
    }
  };

  return (
    <>
      <Whiteboard
        pause={pause}
        isfastTest={true}
        controlData={controlData}
        stopPlaying={stopPlaying}
        setControlData={setControlData}
        setIsReadingTestPause={setIsReadingTestPause}
        readingStatus={readingStatus}
        lessonData={{ ...lessonConfigData, pathname }}
        isArticleSelectReq={isArticleSelectReq}
        saveProgress={saveProgress}
        description={
          <ControlPanelGuide
            data={ExerciseDescription[pathname]}
            intoTest={introTest}
          />
        }
        onPause={(val) => {
          setPause(val);

          if (!val) {
            setStopPlaying(false);
          }
        }}
      >
        <FastReadingTest
          variant={variant}
          control={controlData}
          questions={questions}
          isReadingTestPause={isReadingTestPause}
          onFinishTest={onFinishTest}
          article={controlData.selectedData}
          readingStatus={readingStatus}
          introTest={introTest}
          saveProgress={saveProgress}
          isLesson={isLesson}
          introCompleted={introCompleted}
          className={isPrimaryStudent ? " font-tttkb " : " font-verdana "}
        />
      </Whiteboard>
      {saveErrorPopup}
    </>
  );
}
