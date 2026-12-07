"use client";

import { useEffect, useState } from "react";
import { speedMap } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import { usePauseFinish } from "@/app/(student)/ogrenci/(utils)/hooks/useExerciseHelpers";
import { COLOR_MAP } from "./activevisionAreaThree";

type ActivevisionAreaTwoProps = {
  controls?: {
    level?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
    text?: string;
    articleId?: string;
    objectIcon: string;
    color?: number; // 1–9
  };
  pause?: boolean;
  onFinishTest?: (v: any) => void;
};

const BASE_SIZE = 200;
const BORDER_RADIUS = 4;
// size scale steps
const SIZES = [1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 2.2, 2.4, 2.6, 2.8, 3.0];

export default function ActivevisionAreaTwo({
  controls,
  onFinishTest,
  pause = false,
}: ActivevisionAreaTwoProps) {
  const colorIndex = controls?.color ?? 1;
  const boxColor = COLOR_MAP[colorIndex - 1] || COLOR_MAP[0];
  const level = controls?.level || 3;
  const speed = speedMap[level];

  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % SIZES.length);
    }, speed);

    return () => clearInterval(interval);
  }, [speed]);

  usePauseFinish(pause, onFinishTest);

  const scale = SIZES[step];

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Always visible — only size changes. Scaled with a transform so a
          step doesn't re-layout the page; the radius is divided by the scale
          so the corners look as they did when width/height grew. */}
      <div
        style={{
          width: BASE_SIZE,
          height: BASE_SIZE,
          flexShrink: 0,
          backgroundColor: boxColor,
          borderRadius: BORDER_RADIUS / scale,
          transform: `scale(${scale})`,
          willChange: "transform",
        }}
      />
    </div>
  );
}
