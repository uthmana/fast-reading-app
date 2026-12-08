import { RefObject, useCallback, useEffect, useRef, useState } from "react";

/** Pixels left below the fold before the hint hides. */
const THRESHOLD = 16;

/** The element and its ancestors that may scroll (overflow-y auto/scroll). */
function scrollContainers(el: HTMLElement): HTMLElement[] {
  const found: HTMLElement[] = [];
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === "auto" || overflowY === "scroll") found.push(node);
  }
  return found;
}

const remaining = (el: HTMLElement) =>
  el.scrollHeight - el.scrollTop - el.clientHeight;

/**
 * Whether more of the element sits below the visible area of whichever
 * container scrolls it (the form itself or e.g. the Popup body), and a
 * function that scrolls that container down.
 */
export default function useScrollHint(ref: RefObject<HTMLElement>) {
  const [showHint, setShowHint] = useState(false);
  const containersRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const containers = scrollContainers(el);
    containersRef.current = containers;

    const update = () =>
      setShowHint(containers.some((c) => remaining(c) > THRESHOLD));
    update();

    containers.forEach((c) =>
      c.addEventListener("scroll", update, { passive: true }),
    );
    // Async select options, error messages and window resizes change heights.
    const observer = new ResizeObserver(update);
    observer.observe(el);
    containers.forEach((c) => observer.observe(c));

    return () => {
      containers.forEach((c) => c.removeEventListener("scroll", update));
      observer.disconnect();
    };
  }, [ref]);

  const scrollDown = useCallback(() => {
    const target = containersRef.current.find(
      (c) => remaining(c) > THRESHOLD,
    );
    target?.scrollBy({ top: target.clientHeight * 0.8, behavior: "smooth" });
  }, []);

  return { showHint, scrollDown };
}
