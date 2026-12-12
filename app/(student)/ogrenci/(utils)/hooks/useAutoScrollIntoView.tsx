import { RefObject, useEffect, useLayoutEffect, useRef } from "react";

type UseAutoScrollIntoViewProps = {
  elementRef: RefObject<HTMLElement | null>;
  containerRef?: RefObject<HTMLElement | null>;
  dependencies?: any[];
  disabled?: boolean;
  behavior?: ScrollBehavior;
};

// Fallback for browsers without the `scrollend` event (older Safari).
const SCROLL_END_FALLBACK_MS = 700;

/**
 * Scrolls `elementRef` into the middle of `containerRef` when it is not fully
 * visible. Returns `isScrollingRef`, true while a smooth scroll is running, so
 * callers can hold their animation until the scroll has finished.
 */
export function useAutoScrollIntoView({
  elementRef,
  containerRef,
  dependencies = [],
  disabled = false,
  behavior = "smooth",
}: UseAutoScrollIntoViewProps) {
  const isScrollingRef = useRef(false);
  const stopWaitingRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const element = elementRef.current;
    const container = containerRef?.current;

    if (!element || !container || disabled) return;

    const elementRect = element.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    // Actual visible boundaries of the scrollable container.
    const visibleTop = containerRect.top + container.clientTop;
    const visibleBottom = visibleTop + container.clientHeight;

    // Check whether the entire highlighted text is visible.
    const isFullyVisible =
      elementRect.top >= visibleTop && elementRect.bottom <= visibleBottom;

    if (isFullyVisible) return;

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

    if (behavior === "smooth") {
      stopWaitingRef.current?.();

      const finish = () => {
        isScrollingRef.current = false;
        container.removeEventListener("scrollend", finish);
        window.clearTimeout(timeout);
        stopWaitingRef.current = null;
      };
      const timeout = window.setTimeout(finish, SCROLL_END_FALLBACK_MS);
      container.addEventListener("scrollend", finish);

      isScrollingRef.current = true;
      stopWaitingRef.current = finish;
    }

    container.scrollTo({
      top: targetScroll,
      behavior,
    });
  }, [elementRef, containerRef, disabled, behavior, ...dependencies]);

  useEffect(() => () => stopWaitingRef.current?.(), []);

  return { isScrollingRef };
}
