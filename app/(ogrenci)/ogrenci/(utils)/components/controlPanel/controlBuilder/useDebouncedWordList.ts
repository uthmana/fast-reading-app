import { useEffect, useRef } from "react";
import type { RangeControl } from "./types";

const DEBOUNCE_MS = 1000;

/**
 * Loads the exercise's word list for a slider's value: right away on mount,
 * then once the slider has been still for a second. A newer value (or
 * unmount) cancels the old request.
 */
export function useDebouncedWordList({
  field,
  value,
  enabled,
  setIsLoading,
  onList,
}: {
  field: RangeControl | undefined;
  value: string | undefined;
  enabled: boolean;
  setIsLoading?: (val: boolean) => void;
  onList: (inputKey: string, words: string[]) => void;
}) {
  // Read through refs so a new callback identity doesn't restart the timer.
  const onListRef = useRef(onList);
  const setIsLoadingRef = useRef(setIsLoading);
  onListRef.current = onList;
  setIsLoadingRef.current = setIsLoading;
  const loadedOnceRef = useRef(false);

  const asyncList = field?.asyncList;
  const inputKey = field?.inputKey;

  useEffect(() => {
    if (!enabled || !asyncList || !inputKey) return;
    const controller = new AbortController();
    const delay = loadedOnceRef.current ? DEBOUNCE_MS : 0;
    const timer = setTimeout(async () => {
      loadedOnceRef.current = true;
      setIsLoadingRef.current?.(true);
      try {
        const words = await asyncList(
          parseInt(value || "1"),
          controller.signal,
        );
        if (words?.length) onListRef.current(inputKey, words);
      } catch (error) {
        if (!controller.signal.aborted) console.error(error);
      } finally {
        setIsLoadingRef.current?.(false);
      }
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [enabled, asyncList, inputKey, value]);
}
