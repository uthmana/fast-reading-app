"use client";

import { useEffect } from "react";
import EyeMuscle from "@/app/(student)/ogrenci/(utils)/components/exercises/eye/eyeMuscle";
import { EYE_LEVEL, eyeRunMs } from "./demoContent";

/**
 * Göz Kaslarını Geliştirme for the hero demo: the real exercise, muted, with
 * the eye icon making one lap of the board edge. The exercise never ends by
 * itself, so the scene reports done after one lap.
 */
export default function EyeMuscleScene({ onDone }: { onDone?: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDone?.(), eyeRunMs);
    return () => window.clearTimeout(timer);
    // Runs once per mount; the demo remounts the scene (key) for each run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <EyeMuscle
      muted
      objectSize={48}
      controls={{
        // Prop is typed 1–10 but speedMap (and the exercise) support up to 27.
        level: EYE_LEVEL as 10,
        type: 2,
        objectIcon: "1",
      }}
    />
  );
}
