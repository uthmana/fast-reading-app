"use client";

import { speedMap } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import { useMetronome } from "@/app/(ogrenci)/ogrenci/(utils)/hooks/useMetronome";
import {
  ElementSize,
  useElementSize,
  useLatestRef,
  usePauseFinish,
  usePreloadImage,
} from "@/app/(ogrenci)/ogrenci/(utils)/hooks/useExerciseHelpers";

import React, { useEffect, useRef, useState } from "react";

type EyeMuscleProps = {
  controls?: {
    level?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
    text?: string;
    articleId?: string;
    objectIcon: string;
    type?: number;
  };
  objectSize?: number;
  onFinishTest?: (v: any) => void;
  pause?: boolean;
  /** No metronome tick (landing demo: no sound, and no AudioContext before a click). */
  muted?: boolean;
};

type Point = { x: number; y: number };

// Where the object goes on a given step. `x` is the object's horizontal
// centre and `y` its top edge, in px from the container's top-left corner.
function getEyeMusclePosition(
  type: number,
  step: number,
  size: ElementSize,
  objectSize: number,
): Point {
  const width = size.width || 600;
  const parentHeight = (size.height || 600) - objectSize;
  const parentWidth = width - 38;

  const leftSide = 38;
  const rightSide = parentWidth;
  // Halfway between the left and right positions, i.e. the middle of the board.
  const centerSide = (leftSide + rightSide) / 2;
  const topEdge = -8;
  const bottomEdge = parentHeight + 8;
  // Halfway between the top and bottom positions: the icon's centre sits on
  // the board's vertical centre.
  const middleY = (topEdge + bottomEdge) / 2;

  const pick = (coords: Point[]) => coords[step % coords.length];

  switch (type) {
    case 1:
      return pick([
        { x: leftSide, y: topEdge },
        { x: rightSide, y: topEdge },
        { x: leftSide, y: bottomEdge },
        { x: rightSide, y: bottomEdge },
      ]);
    case 2:
      return pick([
        { x: leftSide, y: topEdge },
        { x: leftSide, y: middleY },
        { x: leftSide, y: bottomEdge },
        { x: centerSide, y: bottomEdge },
        { x: rightSide, y: bottomEdge },
        { x: rightSide, y: middleY },
        { x: rightSide, y: topEdge },
        { x: centerSide, y: topEdge },
      ]);
    case 3: {
      const rows = 9;
      const index = step % 18;
      const row = Math.floor(index / 2);
      return {
        x: index % 2 === 0 ? leftSide : rightSide,
        y: (row / (rows - 1)) * bottomEdge,
      };
    }
    case 4: {
      const columns = 17;
      const col = Math.floor(step / 2) % columns;
      // Columns spread evenly from 5% to 95% of the width, but never past the
      // left/right positions the other types use, so on a narrow (phone)
      // board the icon isn't half cut off at the edges. On wide boards 5% is
      // already inside them, so nothing changes there.
      const first = Math.max(width * 0.05, leftSide);
      const last = Math.min(width * 0.95, rightSide);
      return {
        x: first + ((last - first) * col) / (columns - 1),
        y: step % 2 === 0 ? topEdge : bottomEdge,
      };
    }
    case 5:
      return pick([
        { x: leftSide, y: topEdge },
        { x: leftSide, y: bottomEdge },
        { x: rightSide, y: bottomEdge },
        { x: rightSide, y: topEdge },
      ]);
    case 6:
      return pick([
        { x: leftSide, y: topEdge },
        { x: centerSide, y: middleY },
        { x: rightSide, y: bottomEdge },
        { x: rightSide, y: topEdge },
        { x: centerSide, y: middleY },
        { x: leftSide, y: bottomEdge },
      ]);
    default:
      return {
        x: Math.random() > 0.5 ? leftSide : rightSide,
        y: Math.random() * bottomEdge,
      };
  }
}

export default function EyeMuscle({
  objectSize = 68,
  controls,
  onFinishTest,
  pause = false,
  muted = false,
}: EyeMuscleProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const containerSize = useElementSize(containerRef);
  const stepRef = useRef(0);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<Point>({ x: 0, y: 0 });
  const { initialize, playTick } = useMetronome({
    frequency: 1400,
    volume: 0.8,
    duration: 0.035,
  });
  const audioRef = useLatestRef({ initialize, playTick });

  const level = controls?.level || 1;
  const duration = speedMap[level];
  const type = controls?.type || 1;
  const iconUrl = `/images/objects/icon${controls?.objectIcon}.png`;

  usePreloadImage(iconUrl);
  usePauseFinish(pause, onFinishTest);

  useEffect(() => {
    if (pause) {
      setVisible(false);
      return;
    }

    let timer: ReturnType<typeof setInterval> | undefined;
    let cancelled = false;

    const start = async () => {
      try {
        if (!muted) await audioRef.current.initialize();

        if (cancelled) return;

        timer = setInterval(() => {
          const step = stepRef.current;
          stepRef.current = step + 1;

          setPosition(
            getEyeMusclePosition(type, step, containerSize.current, objectSize),
          );
          setVisible(true);
          if (!muted) void audioRef.current.playTick();
        }, duration);
      } catch (error) {
        console.error("Failed to initialize metronome:", error);
      }
    };

    void start();

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
    };
  }, [duration, type, objectSize, pause, muted, audioRef, containerSize]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex justify-center items-center overflow-y-hidden"
    >
      <div
        className={`absolute left-0 top-0 transition-opacity duration-200 bg-no-repeat bg-contain ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        style={{
          width: objectSize,
          height: objectSize,
          borderRadius: "50%",
          transform: `translate3d(${position.x}px, ${position.y}px, 0) translateX(-50%)`,
          willChange: "transform, opacity",
          backgroundImage: `url(${iconUrl})`,
          transitionProperty: "opacity",
        }}
      />
    </div>
  );
}
