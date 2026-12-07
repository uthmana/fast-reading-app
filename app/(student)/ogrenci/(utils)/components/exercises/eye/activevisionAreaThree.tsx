"use client";

import { useEffect, useState } from "react";
import { speedMap } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import { usePauseFinish } from "@/app/(student)/ogrenci/(utils)/hooks/useExerciseHelpers";

export const COLOR_MAP = [
  "#2ecc71",
  "#f1c40f",
  "#e74c3c",
  "#3498db",
  "#8B4513",
  "#000000",
  "#e67e22",
  "#8e44ad",
  "#ff69b4",
];

// Larger → Outer, Smaller → Inner
const SIZES = [550, 500, 450, 400, 350, 300, 250, 200, 150, 100];
const BORDER_WIDTH = 4;

type ActivevisionAreaThreeProps = {
  controls?: {
    level?: number;
    perspectivecolor?: number;
  };
  onFinishTest?: (v: any) => void;
  pause?: boolean;
};

export default function ActivevisionAreaThree({
  controls,
  onFinishTest,
  pause = false,
}: ActivevisionAreaThreeProps) {
  const level = controls?.level || 3;
  const speedMs = speedMap[level];
  const colorIndex = controls?.perspectivecolor ?? 1;
  const strokeColor = COLOR_MAP[colorIndex - 1] || COLOR_MAP[0];

  const [count, setCount] = useState(1);

  useEffect(() => {
    const t = setInterval(() => {
      setCount((p) => (p >= SIZES.length ? 1 : p + 1));
    }, speedMs);

    return () => clearInterval(t);
  }, [speedMs]);

  usePauseFinish(pause, onFinishTest);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* NESTED, CENTERED SQUARES — keyed by size so a step only adds or
          removes one square instead of resizing all of them. */}
      {SIZES.slice(SIZES.length - count).map((size) => (
        <div
          key={size}
          className="shadow-lg pointer-events-none"
          style={{
            position: "absolute",
            width: size,
            height: size,
            border: `${BORDER_WIDTH}px solid ${strokeColor}`,
            borderRadius: 4,
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        ></div>
      ))}
    </div>
  );
}
