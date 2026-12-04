"use client";

import Countdown from "@/app/(ogrenci)/ogrenci/(utils)/components/countDown/countDown";
import React, { useEffect, useState, useCallback, useRef } from "react";
import { MdCheck } from "react-icons/md";
import { speedMap } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import { useFeedbackSound } from "@/app/(ogrenci)/ogrenci/(utils)/hooks/useFeedbackSound";

const TURKISH_LETTERS = [
  "A",
  "B",
  "C",
  "Ç",
  "D",
  "E",
  "F",
  "G",
  "Ğ",
  "H",
  "I",
  "İ",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "Ö",
  "P",
  "R",
  "S",
  "Ş",
  "T",
  "U",
  "Ü",
  "V",
  "Y",
  "Z",
];

const letterCountMap: Record<number, [number, number]> = {
  1: [4, 6],
  2: [6, 9],
  3: [9, 13],
  4: [13, 18],
  5: [18, 24],
  6: [24, 30],
};

// Letters are scattered over the same area as before (top 0–80 %, left
// 0–90 % of the board), but each one gets its own cell of an 8 × 6 grid and
// a random offset inside it, so two letters can never overlap. 48 cells is
// more than the most letters a round can have (30, difficulty 6).
const GRID_COLS = 8;
const GRID_ROWS = 6;
const AREA_TOP = 80;
const AREA_LEFT = 90;
// Offset stays within the first 40 % of a cell, leaving room for the glyph
// before the next cell starts.
const CELL_JITTER = 0.4;

function scatterPositions(count: number) {
  const cells = Array.from({ length: GRID_COLS * GRID_ROWS }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const cellW = AREA_LEFT / GRID_COLS;
  const cellH = AREA_TOP / GRID_ROWS;
  return cells.slice(0, count).map((cell) => ({
    left: (cell % GRID_COLS) * cellW + Math.random() * cellW * CELL_JITTER,
    top: Math.floor(cell / GRID_COLS) * cellH + Math.random() * cellH * CELL_JITTER,
  }));
}

export default function FindTheNumber({
  onFinishTest,
  setControlData,
  controls,
  pause = false,
}: any) {
  const [letters, setLetters] = useState<
    { letter: string; top: number; left: number }[]
  >([]);
  const [targetLetter, setTargetLetter] = useState("");
  const [userAnswer, setUserAnswer] = useState("");
  const [start, setStart] = useState(false);
  const [countValue, setCountValue] = useState(15);
  const answeredRef = useRef(false);
  const playFeedback = useFeedbackSound();

  // Always keep ref in sync — no useEffect needed, runs synchronously on every render
  const controlsRef = useRef(controls);
  controlsRef.current = controls;

  // Stable callback — no deps, reads fresh controls via ref
  const generateLetters = useCallback(() => {
    answeredRef.current = false;
    const { level, difficultyLevel } = controlsRef.current;
    const difficulty = difficultyLevel || 1;
    const [minLetters, maxLetters] = letterCountMap[difficulty] || [10, 14];
    const totalLetters =
      Math.floor(Math.random() * (maxLetters - minLetters + 1)) + minLetters;

    const first =
      TURKISH_LETTERS[Math.floor(Math.random() * TURKISH_LETTERS.length)];
    let second =
      TURKISH_LETTERS[Math.floor(Math.random() * TURKISH_LETTERS.length)];
    while (second === first) {
      second =
        TURKISH_LETTERS[Math.floor(Math.random() * TURKISH_LETTERS.length)];
    }

    const firstCount = Math.floor(Math.random() * (totalLetters - 1)) + 1;
    const secondCount = totalLetters - firstCount;

    const positions = scatterPositions(totalLetters);
    const newLetters = [
      ...Array<string>(firstCount).fill(first),
      ...Array<string>(secondCount).fill(second),
    ].map((letter, i) => ({ letter, ...positions[i] }));

    setLetters(newLetters);
    setTargetLetter(firstCount >= secondCount ? first : second);
    setUserAnswer("");

    const durationMs = speedMap[level || 1] || 1500;
    setCountValue(Math.max(1, Math.ceil(durationMs / 100)));
    setStart(false);
    setTimeout(() => setStart(true), 50);
  }, []); // stable — no deps needed

  // Fires on mount AND whenever level/difficulty changes
  useEffect(() => {
    generateLetters();
  }, [controls.level, controls.difficultyLevel, generateLetters]);

  // Pause
  useEffect(() => {
    if (pause) {
      onFinishTest?.(null);
    }
  }, [pause, onFinishTest]);

  // Functional updates: the score is computed from the latest state, and
  // nothing else in controlData is overwritten with an old copy.
  const addResult = (isCorrect: boolean) =>
    setControlData((prev: any) => {
      const { right, wrong } = prev.resultDisplay;
      return {
        ...prev,
        resultDisplay: {
          right: isCorrect ? right + 1 : right,
          wrong: isCorrect ? wrong : wrong + 1,
          net: isCorrect ? right + 1 - wrong : right - (wrong + 1),
        },
      };
    });

  const handleCountDownFinish = () => {
    if (!answeredRef.current) {
      // no answer submitted — count as wrong
      addResult(false);
    }
    answeredRef.current = false; // reset for next round
    generateLetters();
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();
    if (!userAnswer || answeredRef.current) return; // prevent double submit

    answeredRef.current = true;
    const correctCount = letters.filter(
      (l) => l.letter === targetLetter,
    ).length;
    const isCorrect = parseInt(userAnswer) === correctCount;

    playFeedback(isCorrect);
    addResult(isCorrect);
    generateLetters();
  };
  return (
    <div className="w-full h-full relative group flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 relative overflow-hidden">
        {letters.map((l, i) => (
          <span
            key={i}
            className="absolute text-3xl font-bold"
            style={{ top: `${l.top}%`, left: `${l.left}%` }}
          >
            {l.letter}
          </span>
        ))}
      </div>

      <div className="flex w-full flex-col items-center gap-2 px-3 py-3">
        <p className="flex items-center gap-2 font-semibold text-brand-primary-200">
          <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-lg bg-brand-primary-200 px-2 font-oswald text-xl text-white">
            {targetLetter}
          </span>
          kaç tane?
        </p>

        <div className="flex items-center gap-2">
          <Countdown
            key={start as any}
            className="h-10 !rounded-lg !bg-brand-tertiary-50 !px-3 !py-0 !text-brand-primary-200 !opacity-100 ring-1 ring-brand-tertiary-100 tabular-nums [&_svg]:!text-brand-primary-100"
            text=""
            initial={countValue}
            start={start}
            showCheckmark={false}
            onFinish={handleCountDownFinish}
          />

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              name="numberTest"
              aria-label={`${targetLetter} kaç tane?`}
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              className="h-10 w-20 rounded-lg border border-brand-tertiary-100 bg-white px-3 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none text-base font-semibold tabular-nums text-brand-primary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50"
            />
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-brand-secondary-300 px-4 text-sm font-semibold text-white shadow-md transition hover:bg-brand-secondary-200 hover:shadow-lg active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary-300 focus-visible:ring-offset-2"
            >
              Doğrula
              <MdCheck className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
