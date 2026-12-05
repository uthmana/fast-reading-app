import type { ReactNode, RefObject } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** Scroll container ref; the exercises keep their highlight in view inside it. */
  innerRef?: RefObject<HTMLDivElement>;
};

/**
 * Landing copy of the student portal's WoodenFrame
 * (app/(ogrenci)/ogrenci/(utils)/components/woodenFrame/woodenFrame.tsx):
 * same wood texture border and inset white board. Kept separate because the
 * portal version clones its child to inject `scrollcontainerref`.
 */
export default function WoodFrame({
  children,
  className = "",
  innerClassName = "",
  innerRef,
}: Props) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-[#6b4426] bg-[#a87349] bg-[url('/images/wood.webp')] bg-cover bg-center p-2 shadow-[0_2px_6px_rgba(0,0,0,0.3),0_18px_40px_-18px_rgba(60,35,15,0.55)] sm:p-2.5 ${className}`}
    >
      {/* Subtle bevel so the wood reads as a raised frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.25),inset_0_-2px_4px_rgba(0,0,0,0.25)]"
      />
      <div
        ref={innerRef}
        className={`relative h-full overflow-hidden rounded bg-white text-gray-800 shadow-[inset_0_4px_10px_rgba(0,0,0,0.25)] ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
}
