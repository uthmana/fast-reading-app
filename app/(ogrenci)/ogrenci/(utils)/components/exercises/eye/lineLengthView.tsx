"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { speedMap } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import {
  useElementSize,
  useLatestRef,
  usePauseFinish,
} from "@/app/(ogrenci)/ogrenci/(utils)/hooks/useExerciseHelpers";

// Two different random words from the pool ("..." until it has loaded).
const pickDifferentWords = (pool?: string[]): [string, string] => {
  if (!pool?.length) {
    return ["...", "..."];
  }

  if (pool.length === 1) {
    return [pool[0], pool[0]];
  }

  const leftIndex = Math.floor(Math.random() * pool.length);

  let rightIndex = Math.floor(Math.random() * pool.length);

  while (rightIndex === leftIndex) {
    rightIndex = Math.floor(Math.random() * pool.length);
  }

  return [pool[leftIndex], pool[rightIndex]];
};

type LineLengthViewProps = {
  controls?: {
    distance?: number;
    letterCount?: number;
    level?: number;
    scroll?: boolean;
    wordList?: string[];
  };
  onFinishTest?: (v: any) => void;
  pause?: boolean;
};

export default function LineLengthView({
  controls,
  onFinishTest,
  pause = false,
}: LineLengthViewProps) {
  // Start on real words when the list is already loaded, not on "...".
  const [initialWords] = useState(() =>
    pickDifferentWords(controls?.wordList),
  );
  const [leftWord, setLeftWord] = useState(initialWords[0]);
  const [rightWord, setRightWord] = useState(initialWords[1]);

  const [yOffset, setYOffset] = useState(0);
  // Gap from the centre line in px: 2 at the lowest setting, then 10 px per
  // step. (Was `distance ?? 1 * 2`, which gave 1 px for a setting of 1.)
  const distanceSetting = controls?.distance ?? 1;
  const distance = distanceSetting > 1 ? distanceSetting * 10 : distanceSetting * 2;
  const scroll = controls?.scroll ?? false;
  const level = controls?.level || 3;
  const rawSpeed = speedMap[level];
  const pool = controls?.wordList;
  const containerRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  // Cached sizes, so a tick doesn't force a layout read.
  const containerSize = useElementSize(containerRef);
  const wordSize = useElementSize(wordRef);
  const intervalMs = useMemo(() => {
    let ms =
      typeof rawSpeed === "number"
        ? rawSpeed
        : parseInt(String(rawSpeed || 1200), 10);
    if (isNaN(ms)) ms = 1200;
    if (ms <= 50) ms *= 1000;
    return Math.max(300, Math.min(10000, ms));
  }, [rawSpeed]);

  // Read by the timer through a ref, so a new list doesn't restart it.
  const poolRef = useLatestRef(pool);

  // Skip the first run: the initial words already come from the pool.
  const isFirstPoolRef = useRef(true);
  useEffect(() => {
    if (isFirstPoolRef.current) {
      isFirstPoolRef.current = false;
      return;
    }
    const [left, right] = pickDifferentWords(pool);
    setLeftWord(left);
    setRightWord(right);
  }, [pool]);

  useEffect(() => {
    if (!scroll) {
      setYOffset(0);
      return;
    }

    const container = containerRef.current;
    const wordEl = wordRef.current;
    if (!container || !wordEl) return;

    const containerH = container.clientHeight;
    const wordH = wordEl.clientHeight;

    const topLimit = -(containerH / 2) + wordH / 2;

    // ✅ Force start from top
    setYOffset(topLimit);
  }, [scroll]);

  useEffect(() => {
    const intv = setInterval(() => {
      const [left, right] = pickDifferentWords(poolRef.current);

      setLeftWord(left);
      setRightWord(right);

      if (!scroll) {
        setYOffset(0);
        return;
      }

      if (!containerRef.current || !wordRef.current) return;

      const containerH = containerSize.current.height;
      const wordH = wordSize.current.height;

      const topLimit = -(containerH / 2) + wordH / 2;
      const bottomLimit = containerH / 2 - wordH / 2;

      const step = 10;

      setYOffset((prev) => {
        let next = prev + step;

        // If reached bottom → restart from top
        if (next >= bottomLimit) {
          return topLimit;
        }

        return next;
      });
    }, intervalMs);

    return () => clearInterval(intv);
  }, [intervalMs, scroll, poolRef, containerSize, wordSize]);

  usePauseFinish(pause, onFinishTest);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center  select-none overflow-hidden"
    >
      {/* LEFT SIDE WORD */}
      <div className="absolute left-0 top-0 bottom-0 w-1/2 overflow-hidden flex items-center justify-end">
        <div
          ref={wordRef}
          className="text-2xl font-light text-black"
          style={{
            transform: `translateX(calc(-50% - ${distance}px)) translateY(${yOffset}px)`,
            transition: "transform 0.2s linear",
          }}
        >
          {leftWord}
        </div>
      </div>

      {/* CENTER SPLIT LINE */}
      <div className="absolute left-1/2 top-0 bottom-0 w-[2px] bg-gray-600 opacity-70 z-10"></div>

      {/* RIGHT SIDE WORD */}
      <div className="absolute right-0 top-0 bottom-0 w-1/2 overflow-hidden flex items-center justify-left">
        <div
          className="text-2xl font-light text-black"
          style={{
            transform: `translateX(calc(50% + ${distance}px)) translateY(${yOffset}px)`,
            transition: "transform 0.2s linear",
          }}
        >
          {rightWord}
        </div>
      </div>
    </div>
  );
}
