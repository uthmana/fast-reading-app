import { useState } from "react";

/**
 * Local state seeded from a prop, reset whenever the prop changes. List
 * pages keep the server's rows in state so deletes show at once, and
 * `router.refresh()` after a save sends new rows that replace them.
 */
export function usePropState<T>(value: T) {
  const [state, setState] = useState(value);
  const [prev, setPrev] = useState(value);
  if (prev !== value) {
    setPrev(value);
    setState(value);
  }
  return [state, setState] as const;
}
