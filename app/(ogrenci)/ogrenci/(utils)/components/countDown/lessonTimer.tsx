"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { IoMdClock } from "react-icons/io";
import { MdCheck } from "react-icons/md";

/**
 * Remaining lesson time, kept outside React state so a tick re-renders only
 * the pills that display it, not the board and the running exercise.
 */
export type LessonTimer = {
  get: () => number;
  subscribe: (listener: () => void) => () => void;
};

/**
 * Counts `initialSeconds` down while `running`, pausing and resuming where it
 * left off. Calls `onTick` with every new value (and once with the initial
 * value) and `onFinish` once when it reaches 0.
 */
export function useLessonTimer({
  initialSeconds,
  enabled,
  running,
  onTick,
  onFinish,
}: {
  initialSeconds: number;
  /** false = the lesson has no countdown; nothing ticks or finishes. */
  enabled: boolean;
  running: boolean;
  onTick?: (seconds: number) => void;
  onFinish?: () => void;
}): LessonTimer {
  const [timer] = useState(() => {
    let time = initialSeconds;
    const listeners = new Set<() => void>();
    return {
      get: () => time,
      set: (value: number) => {
        time = value;
        listeners.forEach((listener) => listener());
      },
      subscribe: (listener: () => void) => {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
    };
  });

  const finishedRef = useRef(false);
  const onTickRef = useRef(onTick);
  const onFinishRef = useRef(onFinish);
  onTickRef.current = onTick;
  onFinishRef.current = onFinish;

  // Report the starting value and finish straight away when there is no
  // time to count (same as the old countdown did on mount).
  useEffect(() => {
    onTickRef.current?.(timer.get());
    if (enabled && timer.get() <= 0 && !finishedRef.current) {
      finishedRef.current = true;
      onFinishRef.current?.();
    }
  }, [enabled, timer]);

  useEffect(() => {
    if (!enabled || !running) return;

    const id = setInterval(() => {
      const next = timer.get() - 1;
      if (next < 0) return;
      timer.set(next);
      onTickRef.current?.(next);
      if (next === 0 && !finishedRef.current) {
        finishedRef.current = true;
        onFinishRef.current?.();
      }
    }, 1000);

    return () => clearInterval(id);
  }, [enabled, running, timer]);

  return timer;
}

/** Pill showing the remaining lesson time; re-renders on its own each tick. */
export function LessonTimerPill({
  timer,
  className = "",
}: {
  timer: LessonTimer;
  className?: string;
}) {
  const time = useSyncExternalStore(timer.subscribe, timer.get, timer.get);
  const done = time <= 0;

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold text-white ring-1 ${
        done
          ? "bg-emerald-500/20 ring-emerald-300/40"
          : "bg-white/10 ring-white/20"
      } ${className}`}
    >
      {done ? (
        <MdCheck className="h-4 w-4" aria-hidden="true" />
      ) : (
        <IoMdClock className="h-4 w-4" aria-hidden="true" />
      )}
      <span className="tabular-nums">{done ? 0 : time}</span>
      sn
      <span className="sr-only" aria-live="polite">
        {done ? "Süre doldu" : ""}
      </span>
    </div>
  );
}
