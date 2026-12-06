"use client";
import React, { useEffect, useId, useRef, useState } from "react";

/**
 * Button with a pop-out panel (the table's ⋮ row menu). The trigger is a
 * real button, so it opens with the keyboard too. Outside clicks and Escape
 * close it (Escape returns focus to the button), and so does picking any
 * button inside the panel.
 */
const Dropdown = ({
  button,
  label,
  children,
  classNames,
  animation,
}: {
  /** Content of the trigger button. */
  button: React.ReactNode;
  /** Accessible name of the trigger, e.g. "İşlemler". */
  label: string;
  children: React.ReactNode;
  /** Position/width classes for the panel. */
  classNames: string;
  animation?: string;
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative flex">
      <button
        ref={buttonRef}
        type="button"
        title={label}
        aria-label={label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50"
      >
        {button}
      </button>
      <div
        id={panelId}
        hidden={!open}
        className={`${classNames} absolute z-10 ${
          animation ?? "origin-top-right"
        }`}
        // An action was picked: close the menu.
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) setOpen(false);
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default Dropdown;
