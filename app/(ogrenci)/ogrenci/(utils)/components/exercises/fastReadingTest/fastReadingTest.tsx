import React, { useEffect, useRef, useState } from "react";
import {
  calculateQuizScore,
  calculateReadingSpeed,
  countWords,
} from "@/app/(ogrenci)/ogrenci/(utils)/helpers/helpers";
import Timer from "@/app/(ogrenci)/ogrenci/(utils)/components/timer/timer";
import Quiz from "../../quiz/quiz";
import {
  IntroTestComplete,
  TestConfirm,
  TestResult,
} from "./testResultPanel";

type FastReadingTestProps = {
  article: { id: string; title: string; description: string; tests: any };
  onFinishTest: (
    v: {
      wpm: number;
      correct: number;
      counter: number;
      variant: string;
      totalQuiz?: number;
    } | null,
  ) => void;
  questions: any;
  control: {
    categorySelect: string;
    articleSelect: string;
    font: string;
    level: number;
    wordsPerFrame: number;
  };
  variant?: string;
  readingStatus?: {
    counter: number;
    totalWords: number;
    wpm: number;
  };
  setReadingStatus?: (v: {
    counter: number;
    totalWords: number;
    wpm: number;
  }) => void;
  introTest?: string | undefined | null;
  className?: string;
  saveProgress?: () => void;
  isLesson?: boolean;
  isReadingTestPause?: boolean;
  /** The last intro test part is saved: show the "Tebrikler" panel. */
  introCompleted?: boolean;
};

const MAXIMUM_READING_SPEED = 2000; // Maximum reading speed in words per minute

export default function FastReadingTest({
  article,
  onFinishTest,
  questions = [],
  control,
  variant = "FASTREADING",
  setReadingStatus,
  readingStatus,
  introTest = "",
  className = "",
  saveProgress,
  isLesson,
  isReadingTestPause,
  introCompleted,
}: FastReadingTestProps) {
  const [isReading, setIsReading] = useState(false);
  const [counter, setCounter] = useState(0);
  const [isTesting, setIsTesting] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(
    {} as { countWord: number; wpm: number; correct: number },
  );
  // Score waiting for the student to save or discard it.
  const [pending, setPending] = useState<{
    countWord: number;
    wpm: number;
    correct: number;
    counter: number;
  } | null>(null);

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

  useEffect(() => {
    if (!setReadingStatus) return;
    const countWord = countWords(article?.description || "");
    const wpm = calculateReadingSpeed(countWord || 1, counter || 1);
    setReadingStatus({ counter: counter || 1, totalWords: countWord, wpm });
  }, [counter, article?.description]);

  useEffect(() => {
    if (isReadingTestPause) {
      handlePause();
    }
  }, [isReadingTestPause]);

  const handlePause = () => {
    if (!article?.description) {
      alert("Makale bulunamadı, daha sonra tekra edin.");
      onFinishTest(null);
      return;
    }
    setIsReading(false);
    setShowResult(false);

    if (readingStatus && readingStatus?.wpm >= MAXIMUM_READING_SPEED) {
      alert("Erken durdurdunuz ölçüm yapılamadı.");
      onFinishTest(null);
      return;
    }

    if (variant === "UNDERSTANDING") {
      if (!questions?.length) {
        alert("Test bulunamadı, Diğer okuma metni seçmeniz gerekiyor.");
        return;
      }
      setIsTesting(true);
      return;
    }

    const countWord = countWords(article?.description || "");
    const wpm = calculateReadingSpeed(countWord, counter);

    setIsTesting(true);
    setPending({ countWord, wpm, correct: 0, counter });
  };

  const handleSave = () => {
    if (!pending) return;
    const { countWord, wpm, correct, counter: duration } = pending;
    setPending(null);
    setResult({ countWord, wpm, correct });
    setShowResult(true);
    if (isLesson) {
      saveProgress?.();
    }
    onFinishTest(
      variant === "UNDERSTANDING"
        ? {
            wpm,
            correct,
            counter: duration,
            variant,
            totalQuiz: questions?.length,
          }
        : { wpm, correct: 0, counter: duration, variant },
    );
  };

  const handleDiscard = () => {
    setPending(null);
    onFinishTest(null);
  };

  const handleQuizFinished = (value: any) => {
    const correctAnswers = article?.tests?.map(
      (item: { answer: string }, index: number) => ({ [index]: item.answer }),
    );

    const countWord = countWords(article?.description || "");
    const wpm = calculateReadingSpeed(countWord, counter);
    const correct = calculateQuizScore(value, correctAnswers);

    if (introTest) {
      onFinishTest({ wpm, correct, counter, variant });
      setIsTesting(true);
      return;
    }

    setIsTesting(true);
    setPending({ countWord, wpm, correct, counter });
  };

  const isUnderstanding = variant === "UNDERSTANDING";

  return (
    <div className={`w-full px-4 py-5 ${className}`}>
      <div className="w-full text-right top-0 absolute left-0">
        <Timer
          className="drop-shadow w-fit ml-auto rounded opacity-0"
          onValue={(v) => setCounter(v)}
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
                fontSize: `${parseInt(control.font)}px`,
                lineHeight: `${parseInt(control.font) * 1.5}px`,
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
          ) : (
            <>
              {isUnderstanding ? (
                <Quiz questions={questions} onFinish={handleQuizFinished} />
              ) : null}

              {pending ? (
                <TestConfirm
                  score={pending}
                  isUnderstanding={isUnderstanding}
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
