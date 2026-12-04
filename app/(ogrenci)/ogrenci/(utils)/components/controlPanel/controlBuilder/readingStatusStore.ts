import { useSyncExternalStore } from "react";

export type ReadingStatus = { counter: number; totalWords: number; wpm: number };

/**
 * Live reading test stats, kept outside React state: the test updates them
 * every second and only `ControlReader` re-renders, not the whole board.
 */
export type ReadingStatusStore = {
  get: () => ReadingStatus;
  set: (value: ReadingStatus) => void;
  subscribe: (listener: () => void) => () => void;
};

export const createReadingStatusStore = (): ReadingStatusStore => {
  let status: ReadingStatus = { counter: 0, totalWords: 0, wpm: 0 };
  const listeners = new Set<() => void>();
  return {
    get: () => status,
    set: (value) => {
      status = value;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};

const EMPTY: ReadingStatus = { counter: 0, totalWords: 0, wpm: 0 };
const noop = () => () => {};

/** Current stats; re-renders the caller when they change. */
export const useReadingStatus = (store?: ReadingStatusStore) =>
  useSyncExternalStore(
    store?.subscribe ?? noop,
    store?.get ?? (() => EMPTY),
    store?.get ?? (() => EMPTY),
  );
