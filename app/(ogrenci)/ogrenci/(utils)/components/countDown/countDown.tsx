import { useEffect, useState, useRef } from "react";
import { IoMdClock } from "react-icons/io";
import { MdCheck } from "react-icons/md";

export default function Countdown({
  initial = 180,
  start = false,
  onFinish,
  className = "",
  text = "sec.",
  showCheckmark = true,
  onTick,
  variant = "default",
}: {
  variant?: "default" | "pill";
  initial: number;
  start: boolean;
  onFinish?: () => void;
  className?: string;
  text?: string;
  showCheckmark?: boolean;
  onTick?: (v: number) => void;
}) {
  const [time, setTime] = useState(initial);
  const finishedRef = useRef(false);

  // Reset when initial changes
  useEffect(() => {
    setTime(initial);
    finishedRef.current = false;
  }, [initial]);

  useEffect(() => {
    if (!start || time <= 0) return;

    const timer = setInterval(() => {
      setTime((t) => t - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [start, time]);

  useEffect(() => {
    if (time <= 0 && !finishedRef.current) {
      finishedRef.current = true;
      onFinish && onFinish();
    }
  }, [time, onFinish]);

  useEffect(() => {
    onTick && onTick(time);
  }, [time]);

  if (variant === "pill") {
    const done = time <= 0;
    return (
      <div
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold text-white ring-1 ${
          done
            ? "bg-emerald-500/20 ring-emerald-300/40"
            : "bg-white/10 ring-white/20"
        } ${className}`}
      >
        {done && showCheckmark ? (
          <MdCheck className="h-4 w-4" aria-hidden="true" />
        ) : (
          <IoMdClock className="h-4 w-4" aria-hidden="true" />
        )}
        <span className="tabular-nums">{done ? 0 : time}</span>
        {text}
        <span className="sr-only" aria-live="polite">
          {done ? "Süre doldu" : ""}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`flex gap-1 px-3 opacity-45 py-2 rounded  text-white items-center justify-center bg-blue-500 ${className}`}
    >
      {time <= 0 ? (
        showCheckmark ? (
          <MdCheck className="w-5 h-5 text-white" />
        ) : (
          <IoMdClock className="w-5 h-5 text-white" />
        )
      ) : (
        <IoMdClock className="w-5 h-5 text-white" />
      )}
      <span className="font-bold"> {time <= 0 ? 0 : time} </span> {text}
    </div>
  );
}
