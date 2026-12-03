import { RefObject, useEffect, useLayoutEffect, useRef } from "react";

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

// Always holds the latest value, so effects and timers can call the newest
// callback without listing it as a dependency (and restarting).
export function useLatestRef<T>(value: T) {
  const ref = useRef(value);
  useIsoLayoutEffect(() => {
    ref.current = value;
  });
  return ref;
}

// Exercises report "finished" (null result) once they are paused.
export function usePauseFinish(
  pause: boolean,
  onFinishTest?: (v: any) => void,
) {
  const onFinishRef = useLatestRef(onFinishTest);
  useEffect(() => {
    if (pause) onFinishRef.current?.(null);
  }, [pause, onFinishRef]);
}

export type ElementSize = { width: number; height: number };

// Tracks an element's client size in a ref, so timer callbacks can read it
// without forcing a layout on every tick.
export function useElementSize(ref: RefObject<HTMLElement>) {
  const sizeRef = useRef<ElementSize>({ width: 0, height: 0 });

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      sizeRef.current = { width: el.clientWidth, height: el.clientHeight };
    };
    measure();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return sizeRef;
}

// Fetches and decodes an image ahead of time so it doesn't pop in late.
export function usePreloadImage(src?: string) {
  useEffect(() => {
    if (!src || typeof window === "undefined") return;
    const img = new Image();
    img.src = src;
    img.decode?.().catch(() => {});
  }, [src]);
}
