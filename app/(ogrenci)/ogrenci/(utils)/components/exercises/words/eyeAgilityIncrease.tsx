"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  frameTransitionDuration,
  speedMap,
} from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import {
  useLatestRef,
  usePauseFinish,
} from "@/app/(ogrenci)/ogrenci/(utils)/hooks/useExerciseHelpers";

type TachistoProps = {
  autoStart?: boolean;
  className?: string;
  onComplete?: () => void;
  controls?: {
    level?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
    wordsPerFrame: number;
    font: string;
    wordList: string[];
  };
  onFinishTest?: (val: any) => void;
  pause?: boolean;
};

const NO_WORDS: string[] = [];

export default function EyeAgilityIncrease({
  autoStart = true,
  className = "",
  pause = false,
  controls,
  onComplete,
  onFinishTest,
}: TachistoProps) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [position, setPosition] = useState({ top: 50, left: 50 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const elementRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useLatestRef(onComplete);

  const frames = controls?.wordList ?? NO_WORDS;
  const frameDurationMs = speedMap[controls?.level || 1];
  const font = controls?.font;

  usePauseFinish(pause, onFinishTest);

  // Each word shows for frameDurationMs, then the board stays blank for
  // frameTransitionDuration before the next one. A new list or speed starts
  // over from the first word.
  useEffect(() => {
    setIndex(0);
    setVisible(true);
    if (!autoStart || !frames.length) return;

    let timer: number | undefined;
    let current = 0;
    const showNext = () => {
      timer = window.setTimeout(() => {
        setVisible(false);
        timer = window.setTimeout(() => {
          if (current + 1 >= frames.length) {
            // Stay on the last word.
            setVisible(true);
            onCompleteRef.current?.();
            return;
          }
          current += 1;
          setIndex(current);
          setVisible(true);
          showNext();
        }, frameTransitionDuration);
      }, frameDurationMs);
    };
    showNext();

    return () => window.clearTimeout(timer);
  }, [frames, frameDurationMs, autoStart, onCompleteRef]);

  // Place each word at a random spot measured with the word itself in the
  // element (before paint), so a long word never runs past the edge.
  useLayoutEffect(() => {
    const container = containerRef.current;
    const element = elementRef.current;
    if (!container || !element) return;

    const maxTop = Math.max(0, container.clientHeight - element.offsetHeight);
    const maxLeft = Math.max(0, container.clientWidth - element.offsetWidth);
    setPosition({
      top: Math.random() * maxTop,
      left: Math.random() * maxLeft,
    });
  }, [index, frames, font]);

  return (
    <div
      ref={containerRef}
      className={`relative group w-full h-full flex justify-center items-center overflow-hidden ${className}`}
    >
      {/* Moving text block */}
      <div
        ref={elementRef}
        className="absolute py-[6px] font-semibold px-3 whitespace-nowrap flex justify-center items-center"
        style={{
          top: position.top,
          left: position.left,
          fontSize: `${font}px`,
          lineHeight: 1.5,
          opacity: visible ? 1 : 0,
        }}
      >
        {frames.length > 0 ? (
          frames[index]
        ) : (
          <span className="text-gray-400">Metin yok</span>
        )}
      </div>
    </div>
  );
}
