"use client";

import React, { RefObject, useEffect, useRef, useState } from "react";
import wood_img from "/public/images/wood.webp";
import BookLoader from "@/app/(student)/ogrenci/(utils)/components/whiteboard/bookLoader";

type LoaderVariant = "overlay" | "subtle";

// overlay: loads shorter than the delay don't show the loader at all, so a
//   quick request doesn't flash a blurred cover over the board.
// subtle: shows at once (so a settings change mid-exercise is acknowledged)
//   and stays up for a minimum time, so a quick request doesn't blink.
const LOADER_TIMING: Record<LoaderVariant, { delay: number; minVisible: number }> = {
  overlay: { delay: 300, minVisible: 0 },
  subtle: { delay: 0, minVisible: 600 },
};

function useLoaderVisible(flag: boolean, variant: LoaderVariant) {
  const { delay, minVisible } = LOADER_TIMING[variant];
  const [shown, setShown] = useState(false);
  const shownAtRef = useRef(0);

  useEffect(() => {
    if (flag) {
      const timer = setTimeout(() => {
        shownAtRef.current = Date.now();
        setShown(true);
      }, delay);
      return () => clearTimeout(timer);
    }
    const remaining = minVisible - (Date.now() - shownAtRef.current);
    if (remaining <= 0) {
      setShown(false);
      return;
    }
    const timer = setTimeout(() => setShown(false), remaining);
    return () => clearTimeout(timer);
  }, [flag, delay, minVisible]);

  return shown;
}

/**
 * Wood-bordered slate the exercise guides and exercises render on.
 * The inner element is the scroll container: it gets the font size and is
 * handed to the child as `scrollcontainerref` (reading exercises scroll it).
 */
export default function WoodenFrame({
  className = "",
  innerClassName = "",
  children,
  font,
  innerRef,
  isLoading,
  loaderVariant = "overlay",
}: {
  className?: string;
  innerClassName?: string;
  children?: React.ReactNode;
  /** Font size in px; a string from localStorage or a slider number. */
  font?: string | number;
  innerRef?: RefObject<HTMLDivElement>;
  isLoading?: boolean;
  loaderVariant?: LoaderVariant;
}) {
  const showLoader = useLoaderVisible(!!isLoading, loaderVariant);
  const fontSize = font ? parseInt(String(font)) : NaN;
  const fontStyle = Number.isNaN(fontSize)
    ? undefined
    : { fontSize: `${fontSize}px`, lineHeight: `${fontSize * 1.5}px` };

  return (
    <div
      className={`relative mx-auto flex min-h-[84px] w-full items-center justify-center overflow-hidden rounded-md border border-gray-400 bg-[#a87349] shadow-[0_2px_6px_rgba(0,0,0,0.3)] ${className}`}
    >
      <img
        src={wood_img.src}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="absolute inset-0 z-0 h-full w-full object-cover"
      />

      <div
        ref={innerRef}
        className={`absolute inset-3 z-[2] overflow-y-auto rounded bg-white bg-[url('/images/slate.jpg')] bg-repeat px-5 py-1 text-gray-800 ${
          // The subtle loader sits over a running exercise: don't lock its scroll.
          showLoader && loaderVariant === "overlay" ? "!overflow-hidden" : ""
        } ${innerClassName}`}
        style={fontStyle}
      >
        {React.isValidElement(children)
          ? React.cloneElement(children, {
              scrollcontainerref: innerRef,
            } as any)
          : children}
      </div>

      {/* Inner shadow on its own layer so scrolling doesn't repaint it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 z-[3] rounded shadow-[inset_0_4px_10px_rgba(0,0,0,0.25)]"
      />

      {showLoader ? <BookLoader variant={loaderVariant} /> : null}
    </div>
  );
}
