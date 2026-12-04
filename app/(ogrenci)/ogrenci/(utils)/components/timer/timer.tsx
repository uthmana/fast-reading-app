"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts the seconds while `start` is true, adding up across pauses. Elapsed
 * time comes from the clock, not from counting ticks, so a slow device or a
 * throttled background tab doesn't make the reading time come out short.
 * `onValue` gets each new whole second.
 */
export default function Timer({
  start,
  onValue,
  className,
}: {
  start: boolean;
  onValue?: (v: number) => void;
  className?: string;
}) {
  const [seconds, setSeconds] = useState(0);
  const onValueRef = useRef(onValue);
  onValueRef.current = onValue;
  // Milliseconds counted before the current run.
  const elapsedBeforeRef = useRef(0);
  const lastSecondRef = useRef(0);

  useEffect(() => {
    if (!start) return;
    const startedAt = Date.now();
    const elapsedMs = () => elapsedBeforeRef.current + Date.now() - startedAt;

    const report = () => {
      const whole = Math.floor(elapsedMs() / 1000);
      if (whole === lastSecondRef.current) return;
      lastSecondRef.current = whole;
      setSeconds(whole);
      onValueRef.current?.(whole);
    };

    // Ticks only decide how often we look at the clock.
    const id = setInterval(report, 250);
    return () => {
      clearInterval(id);
      report();
      elapsedBeforeRef.current = elapsedMs();
    };
  }, [start]);

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, "0");
    const secs = (totalSeconds % 60).toString().padStart(2, "0");
    return `${minutes}:${secs}`;
  };

  return (
    <div
      className={`text-2xl font-mono font-semibold text-green-800 ${className}`}
    >
      {formatTime(seconds)}
    </div>
  );
}
