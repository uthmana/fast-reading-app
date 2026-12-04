import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  MAXIMUM_READING_SPEED,
  calculateReadingSpeed,
  countWords,
} from "@/app/(ogrenci)/ogrenci/(utils)/helpers/readingTest";
import Timer from "@/app/(ogrenci)/ogrenci/(utils)/components/timer/timer";
import type { SelectedArticle } from "@/app/(ogrenci)/ogrenci/(utils)/components/controlPanel/controlBuilder/types";
import type { ReadingStatusStore } from "@/app/(ogrenci)/ogrenci/(utils)/components/controlPanel/controlBuilder/readingStatusStore";
import Quiz from "../../quiz/quiz";
import {
  IntroTestComplete,
  TestConfirm,
  TestNotice,
  TestResult,
  type TestScore,
} from "./testResultPanel";

/** What the test hands to the page; /api/attempts scores it. */
export type TestSubmission = {
  variant: string;
  articleId: number;
  durationSec: number;
  /** Question index → chosen option id (comprehension tests). */
  answers?: Record<string, string>;
};

type FastReadingTestProps = {
  /** Null until an article is chosen or loaded. */
  article: SelectedArticle | null;
  /**
   * Called with the result to save (resolves with the score the server
   * computed, or null if it failed), or with null when the test stops.
   */
  onFinishTest: (
    v: TestSubmission | null,
  ) => Promise<TestScore | null> | void;
  questions: any;
  control: {
    categorySelect: string;
    articleSelect: string;
    font: string | number;
    level: number;
    wordsPerFrame: number;
  };
  variant?: string;
  /** Live stats shown in the control panel. */
  readingStatus?: ReadingStatusStore;
  introTest?: string | undefined | null;
  className?: string;
  saveProgress?: () => void;
  isLesson?: boolean;
  isReadingTestPause?: boolean;
  /** The last intro test part is saved: show the "Tebrikler" panel. */
  introCompleted?: boolean;
};

type Pending = {
  wpm: number;
  counter: number;
  answers?: Record<string, string>;
};

export default function FastReadingTest({
  article,
  onFinishTest,
  questions = [],
  control,
  variant = "FASTREADING",
  readingStatus,
  introTest = "",
  className = "",
  saveProgress,
  isLesson,
  isReadingTestPause,
  introCompleted,
}: FastReadingTestProps) {
  const [isReading, setIsReading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [result, setResult] = useState<TestScore>({ wpm: 0, correct: 0 });
  // Score waiting for the student to save or discard it.
  const [pending, setPending] = useState<Pending | null>(null);
  // Why the test can't be scored; closing it ends the test.
  const [notice, setNotice] = useState<{ title: string; text: string } | null>(
    null,
  );
  // Reading time in seconds. A ref: the timer ticks every second and only
  // the live stats need to update, not this component.
  const counterRef = useRef(0);
  const totalWords = useMemo(
    () => countWords(article?.description || ""),
    [article?.description],
  );

  const showNotice = (title: string, text: string) => {
    setIsReading(false);
    setShowResult(false);
    setIsTesting(true);
    setNotice({ title, text });
  };

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto"; // reset height
      textarea.style.height = textarea.scrollHeight + "px"; // adjust to content
    }

    if (article?.description) {
      setIsReading(true);
    }
  }, [article?.description, control.font]);

  // A new article starts the clock again (the Timer remounts on its id).
  useEffect(() => {
    counterRef.current = 0;
    readingStatus?.set({ counter: 0, totalWords, wpm: 0 });
  }, [article?.id, totalWords, readingStatus]);

  const handleTick = (seconds: number) => {
    counterRef.current = seconds;
    readingStatus?.set({
      counter: seconds || 1,
      totalWords,
      wpm: calculateReadingSpeed(totalWords || 1, seconds || 1),
    });
  };

  useEffect(() => {
    if (isReadingTestPause) {
      handlePause();
    }
  }, [isReadingTestPause]);

  const handlePause = () => {
    if (!article?.description) {
      showNotice(
        "Makale bulunamadı",
        "Okuma metni yüklenemedi. Lütfen daha sonra tekrar deneyin.",
      );
      return;
    }
    setIsReading(false);
    setShowResult(false);

    const counter = counterRef.current;
    const wpm = calculateReadingSpeed(totalWords || 1, counter || 1);
    if (wpm >= MAXIMUM_READING_SPEED) {
      showNotice(
        "Ölçüm yapılamadı",
        "Testi çok erken durdurdunuz. Metni okuyup bitirdikten sonra durdurun.",
      );
      return;
    }

    if (variant === "UNDERSTANDING") {
      if (!questions?.length) {
        showNotice(
          "Test bulunamadı",
          "Bu metnin soruları yok. Lütfen başka bir okuma metni seçin.",
        );
        return;
      }
      setIsTesting(true);
      return;
    }

    setIsTesting(true);
    setPending({ wpm, counter });
  };

  const submission = (counter: number, answers?: Record<string, string>) => ({
    variant,
    articleId: Number(article?.id),
    durationSec: counter,
    ...(answers ? { answers } : {}),
  });

  const handleSave = async () => {
    if (!pending || isSaving) return;
    const { counter, answers } = pending;
    setIsSaving(true);
    const score = await onFinishTest(submission(counter, answers));
    setIsSaving(false);
    setPending(null);
    if (!score) {
      showNotice(
        "Sonuç kaydedilemedi",
        "Bir sorun oluştu. Lütfen testi tekrar deneyin.",
      );
      return;
    }
    if (isLesson) {
      saveProgress?.();
    }
    setResult(score);
    setShowResult(true);
  };

  const handleDiscard = () => {
    setPending(null);
    onFinishTest(null);
  };

  // The answers go to the server; it knows which ones are correct.
  const handleQuizFinished = (answers: Record<string, string>) => {
    const counter = counterRef.current;

    if (introTest) {
      onFinishTest(submission(counter, answers));
      setIsTesting(true);
      return;
    }

    setIsTesting(true);
    setPending({
      wpm: calculateReadingSpeed(totalWords || 1, counter || 1),
      counter,
      answers,
    });
  };

  const isUnderstanding = variant === "UNDERSTANDING";

  return (
    <div className={`w-full px-4 py-5 ${className}`}>
      <div className="w-full text-right top-0 absolute left-0">
        <Timer
          key={article?.id}
          className="drop-shadow w-fit ml-auto rounded opacity-0"
          onValue={handleTick}
          start={isReading}
        />
      </div>
      {!isTesting ? (
        <div className="w-full h-full text-left relative">
          {article?.description ? (
            <textarea
              id="textareaRef"
              ref={textareaRef}
              style={{
                fontSize: `${parseInt(String(control.font))}px`,
                lineHeight: `${parseInt(String(control.font)) * 1.5}px`,
              }}
              readOnly
              className="w-full  resize-none bg-transparent outline-none"
              value={article?.description}
            />
          ) : (
            <p className="text-center font-semibold">
              Önce Kategori ve Makale seçmeniz gerekiyor
            </p>
          )}
        </div>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 py-4">
          {introCompleted ? (
            <IntroTestComplete />
          ) : notice ? (
            <TestNotice
              title={notice.title}
              text={notice.text}
              onClose={() => {
                setNotice(null);
                onFinishTest(null);
              }}
            />
          ) : (
            <>
              {isUnderstanding ? (
                <Quiz questions={questions} onFinish={handleQuizFinished} />
              ) : null}

              {pending ? (
                <TestConfirm
                  score={{ wpm: pending.wpm, correct: null }}
                  isUnderstanding={isUnderstanding}
                  isSaving={isSaving}
                  onSave={handleSave}
                  onCancel={handleDiscard}
                />
              ) : null}

              {showResult ? (
                <TestResult
                  score={result}
                  isUnderstanding={isUnderstanding}
                  onClose={() => onFinishTest(null)}
                />
              ) : null}
            </>
          )}
        </div>
      )}
    </div>
  );
}
