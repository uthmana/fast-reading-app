"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  frameTransitionDuration,
  speedMap,
} from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import { useAudioSound } from "@/app/(ogrenci)/ogrenci/(utils)/hooks/useAudioSound";
import { useLatestRef } from "@/app/(ogrenci)/ogrenci/(utils)/hooks/useExerciseHelpers";

type TachistoProps = {
  autoStart?: boolean;
  className?: string;
  onComplete?: () => void;
  controls: {
    level: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
    wordsPerFrame: number;
    font: string;
    wordList: string[];
  };
  onFinishTest?: (val: any) => void;
  pause?: boolean;
  isLesson?: boolean;
  saveProgress?: () => void;
};

export default function LevelUp({
  autoStart = true,
  className = "",
  controls,
  onFinishTest,
  pause = false,
  isLesson = false,
  saveProgress,
}: TachistoProps) {
  const [index, setIndex] = useState(0);
  const [isTesting, setIsTesting] = useState(autoStart);
  const [resultMessage, setResultMessage] = useState<any>(null);
  const [opacity, setOpacity] = useState(1);
  const [displayWords, setDisplayWords] = useState<string[]>([]);

  const runIdRef = useRef(0);
  const answersRef = useRef<{ answer: string; index: number }[]>([]);
  // The word being answered (shows the answer form), and how to hand the
  // answer to the waiting run.
  const [asking, setAsking] = useState<{ index: number; total: number } | null>(
    null,
  );
  const answerResolveRef = useRef<((answer: string) => void) | null>(null);

  const { level, wordList, font, wordsPerFrame } = controls;
  const levelMapped = speedMap[level];
  const { playSound } = useAudioSound("/audios/LevelUp.mp3");
  // Read through refs: the lesson page passes new copies of these on every
  // re-render (e.g. a font change), which must not restart a running test.
  const onFinishTestRef = useLatestRef(onFinishTest);
  const saveProgressRef = useLatestRef(saveProgress);
  const playSoundRef = useLatestRef(playSound);

  const sleep = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

  const askAnswer = (index: number, total: number) =>
    new Promise<string>((resolve) => {
      answerResolveRef.current = resolve;
      setAsking({ index, total });
    });

  const submitAnswer = (answer: string) => {
    const resolve = answerResolveRef.current;
    answerResolveRef.current = null;
    setAsking(null);
    resolve?.(answer);
  };

  /** ================= RESULTS ================= */
  const calculateResult = (
    words: string[],
    answers: { answer: string; index: number }[],
  ) => {
    const correct = words.reduce((acc, word, i) => {
      const userAnswer = answers.find((item) => item.index === i)?.answer ?? "";

      return userAnswer.trim().toLowerCase() === word.trim().toLowerCase()
        ? acc + 1
        : acc;
    }, 0);

    if (isLesson) {
      saveProgressRef.current?.();
    }

    const resultData = {
      wpf: wordsPerFrame,
      durationSec: levelMapped,
      variant: "FASTVISION",
      correct: words.length ? Math.round((correct / words.length) * 100) : 0,
      // Words per minute at this exposure: wordsPerFrame words shown for
      // levelMapped ms each.
      wpm: Math.round(((wordsPerFrame || 1) * 60000) / levelMapped),
    };

    setIsTesting(false);
    onFinishTestRef.current?.(resultData);
    setResultMessage(resultData);
    if (isLesson) {
      playSoundRef.current();
    }
  };

  /** ================= TEST SETUP ================= */
  useEffect(() => {
    const runId = ++runIdRef.current;
    const words = [...(wordList ?? [])];

    setDisplayWords(words);
    setIndex(0);
    setOpacity(1);
    setResultMessage(null);
    setAsking(null);
    answersRef.current = [];

    if (pause || !autoStart || !words.length) {
      setIsTesting(false);
      return;
    }

    setIsTesting(true);

    const run = async () => {
      for (let i = 0; i < words.length; i++) {
        if (runIdRef.current !== runId) return;

        setIndex(i);
        setOpacity(1);
        await sleep(levelMapped);

        if (runIdRef.current !== runId) return;

        setOpacity(0);
        await sleep(frameTransitionDuration);
        if (runIdRef.current !== runId) return;

        const answer = await askAnswer(i, words.length);
        if (runIdRef.current !== runId) return;

        answersRef.current.push({ answer, index: i });
        await sleep(frameTransitionDuration);
      }

      if (runIdRef.current !== runId) return;

      calculateResult(words, answersRef.current);
    };

    void run();

    return () => {
      // Invalidate this run so it cannot continue after a dependency change,
      // and release a run waiting for an answer.
      runIdRef.current++;
      const resolve = answerResolveRef.current;
      answerResolveRef.current = null;
      resolve?.("");
    };
  }, [wordList, levelMapped, wordsPerFrame, pause, autoStart, isLesson]);

  /** ================= UI ================= */
  return (
    <div
      className={`relative group w-full h-full flex justify-center items-center ${className}`}
    >
      {isTesting && asking ? (
        <AnswerForm
          key={asking.index}
          index={asking.index}
          total={asking.total}
          onSubmit={submitAnswer}
        />
      ) : null}

      {isTesting && !asking && (
        <div
          className="font-semibold"
          style={{
            fontSize: `${font}px`,
            lineHeight: 1.5,
            opacity,
          }}
        >
          {displayWords[index] ?? ""}
        </div>
      )}

      {resultMessage && (
        <div className="flex flex-col items-center justify-center w-full h-full font-semibold">
          <h2 className="text-2xl font-bold mb-4">TEBRİKLER.</h2>
          <p className="font-bold">
            <span className="text-red-500">{wordsPerFrame} </span>
            kelimelik metinleri{" "}
            <span className="text-red-500">{levelMapped}</span> ms de doğru
            görme, anlama oranınız %{" "}
            <span className="text-red-500">{resultMessage.correct}</span>
          </p>
        </div>
      )}
    </div>
  );
}

/** Asks what the student saw; Enter or "Devam" sends it. */
function AnswerForm({
  index,
  total,
  onSubmit,
}: {
  index: number;
  total: number;
  onSubmit: (answer: string) => void;
}) {
  const [value, setValue] = useState("");
  const inputId = `level-up-answer-${index}`;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value);
      }}
      className="mx-auto flex w-full max-w-md flex-col gap-3 rounded-xl border border-brand-tertiary-100 bg-white p-5 font-sans shadow-sm"
    >
      <label
        htmlFor={inputId}
        className="font-oswald text-lg text-brand-primary-200"
      >
        Gördüğünüz kelime(ler) ne idi?{" "}
        <span className="text-sm text-gray-500 tabular-nums">
          ({index + 1}/{total})
        </span>
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          autoFocus
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-11 min-w-0 flex-1 rounded-lg border border-brand-tertiary-100 bg-white px-3 text-base text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50"
        />
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center rounded-lg bg-brand-secondary-300 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-secondary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2"
        >
          Devam
        </button>
      </div>
    </form>
  );
}
