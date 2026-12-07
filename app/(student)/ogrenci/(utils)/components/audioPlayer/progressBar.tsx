"use client";

import { useEffect, useState } from "react";

const formatTime = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

/**
 * Seek bar for the music player. It listens to the element itself, so the
 * ~4 timeupdate events per second re-render only this bar.
 */
export default function ProgressBar({
  audio,
}: {
  audio: HTMLAudioElement | null;
}) {
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!audio) return;
    const onTime = () => setTime(audio.currentTime);
    const onDuration = () =>
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onReset = () => {
      setTime(0);
      setDuration(0);
    };
    onTime();
    onDuration();
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onDuration);
    audio.addEventListener("durationchange", onDuration);
    audio.addEventListener("emptied", onReset);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onDuration);
      audio.removeEventListener("durationchange", onDuration);
      audio.removeEventListener("emptied", onReset);
    };
  }, [audio]);

  const disabled = !audio || duration === 0;

  return (
    <div className="flex flex-col gap-1">
      <input
        type="range"
        min={0}
        max={duration || 1}
        step={0.1}
        value={Math.min(time, duration || 1)}
        disabled={disabled}
        onChange={(e) => {
          if (!audio) return;
          const t = Number(e.target.value);
          audio.currentTime = t;
          setTime(t);
        }}
        aria-label="Parça konumu"
        aria-valuetext={`${formatTime(time)} / ${formatTime(duration)}`}
        className="h-1.5 w-full cursor-pointer accent-brand-secondary-300 disabled:cursor-default disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50"
      />
      <div className="flex justify-between text-[11px] tabular-nums text-gray-500">
        <span>{formatTime(time)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}
