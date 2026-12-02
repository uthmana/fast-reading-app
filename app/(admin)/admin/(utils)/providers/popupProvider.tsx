"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type PopupContextType = {
  /** True while at least one Popup is open. */
  isAnyOpen: boolean;
  /** Called by Popup when it opens; returns the cleanup to call on close. */
  register?: () => () => void;
};

const PopupContext = createContext<PopupContextType>({ isAnyOpen: false });

/**
 * Counts open popups so the layout can react (the sidebar closes itself)
 * and locks page scrolling while any popup is open. A count instead of a
 * boolean means an open popup that unmounts can't leave a stale "open".
 */
export function PopupProvider({ children }: { children: React.ReactNode }) {
  const [openCount, setOpenCount] = useState(0);
  const isAnyOpen = openCount > 0;

  const register = useCallback(() => {
    setOpenCount((c) => c + 1);
    return () => setOpenCount((c) => Math.max(0, c - 1));
  }, []);

  // `showModal()` makes the page inert but doesn't stop it scrolling.
  useEffect(() => {
    if (!isAnyOpen) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [isAnyOpen]);

  const value = useMemo(() => ({ isAnyOpen, register }), [isAnyOpen, register]);

  return (
    <PopupContext.Provider value={value}>{children}</PopupContext.Provider>
  );
}

export function usePopup() {
  return useContext(PopupContext);
}
