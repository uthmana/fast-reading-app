import { RefObject, useEffect, useLayoutEffect, useRef } from "react";

type UseAutoScrollIntoViewProps = {
  elementRef: RefObject<HTMLElement | null>;
  containerRef?: RefObject<HTMLElement | null>;
  dependencies?: any[];
  disabled?: boolean;
  behavior?: ScrollBehavior;
  /** Length of the smooth scroll in ms. */
  duration?: number;
};

// The browser's own smooth scroll can't be slowed down, so the hook animates
// the scroll itself over this duration.
const SCROLL_DURATION_MS = 800;

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Scrolls `elementRef` into the middle of `containerRef` when it is above the
 * view or has reached the last visible line. Returns `isScrollingRef`, true
 * while a smooth scroll is running, so callers can hold their animation until
 * the scroll has finished.
 */
export function useAutoScrollIntoView({
  elementRef,
  containerRef,
  dependencies = [],
  disabled = false,
  behavior = "smooth",
  duration = SCROLL_DURATION_MS,
}: UseAutoScrollIntoViewProps) {
  const isScrollingRef = useRef(false);
  const stopScrollRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const element = elementRef.current;
    const container = containerRef?.current;

    if (!element || !container || disabled) return;

    const elementRect = element.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    // Actual visible boundaries of the scrollable container.
    const visibleTop = containerRect.top + container.clientTop;
    const visibleBottom = visibleTop + container.clientHeight;

    // Height of one line of text (`normal` line height falls back to 1.2em).
    const style = window.getComputedStyle(element);
    const lineHeight =
      parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;

    // Scroll as soon as the highlight reaches the last visible line (no full
    // line of room left below it), not only once it has left the view.
    const needsScroll =
      elementRect.top < visibleTop ||
      elementRect.bottom + lineHeight > visibleBottom;

    if (!needsScroll) return;

    // Calculate the centers.
    const elementCenter = elementRect.top + elementRect.height / 2;
    const containerCenter = visibleTop + container.clientHeight / 2;

    const offset = elementCenter - containerCenter;

    // Keep scrolling within container boundaries.
    const maxScroll = container.scrollHeight - container.clientHeight;

    const targetScroll = Math.max(
      0,
      Math.min(container.scrollTop + offset, maxScroll),
    );

    if (Math.abs(targetScroll - container.scrollTop) < 1) return;

    stopScrollRef.current?.();

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (behavior !== "smooth" || reduceMotion || duration <= 0) {
      container.scrollTop = targetScroll;
      return;
    }

    const startScroll = container.scrollTop;
    const distance = targetScroll - startScroll;
    let startTime: number | null = null;
    let frame = 0;

    const stop = () => {
      window.cancelAnimationFrame(frame);
      isScrollingRef.current = false;
      stopScrollRef.current = null;
    };

    const step = (now: number) => {
      if (startTime === null) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      container.scrollTop = startScroll + distance * easeInOutCubic(progress);
      if (progress < 1) {
        frame = window.requestAnimationFrame(step);
      } else {
        stop();
      }
    };

    isScrollingRef.current = true;
    stopScrollRef.current = stop;
    frame = window.requestAnimationFrame(step);
  }, [elementRef, containerRef, disabled, behavior, duration, ...dependencies]);

  useEffect(() => () => stopScrollRef.current?.(), []);

  return { isScrollingRef };
}
