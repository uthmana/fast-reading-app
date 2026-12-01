import React, { RefObject } from "react";
import wood_img from "/public/images/wood.jpg";
import BookLoader from "@/app/(ogrenci)/ogrenci/(utils)/components/whiteboard/bookLoader";

/**
 * Wood-bordered slate the exercise guides and exercises render on.
 * The inner element is the scroll container: it gets the font size and is
 * handed to the child as `scrollcontainerref` (reading exercises scroll it).
 */
export default function WoodenFrame({
  className = "",
  innerClassName = "",
  children,
  font,
  innerRef,
  isLoading,
}: {
  className?: string;
  innerClassName?: string;
  children?: React.ReactNode;
  font?: string;
  innerRef?: RefObject<HTMLDivElement>;
  isLoading?: boolean;
}) {
  const fontSize = font ? parseInt(font) : NaN;
  const fontStyle = Number.isNaN(fontSize)
    ? undefined
    : { fontSize: `${fontSize}px`, lineHeight: `${fontSize * 1.5}px` };

  return (
    <div
      className={`relative mx-auto flex min-h-[84px] w-full items-center justify-center overflow-hidden rounded-md border border-gray-400 bg-[#a87349] shadow-[0_2px_6px_rgba(0,0,0,0.3)] ${className}`}
    >
      <img
        src={wood_img.src}
        alt=""
        aria-hidden="true"
        decoding="async"
        className="absolute inset-0 z-0 h-full w-full object-cover"
      />

      <div
        ref={innerRef}
        className={`absolute inset-3 z-[2] overflow-y-auto rounded bg-white bg-[url('/images/slate.jpg')] bg-repeat px-5 py-1 text-gray-800 ${
          isLoading ? "!overflow-hidden" : ""
        } ${innerClassName}`}
        style={fontStyle}
      >
        {React.isValidElement(children)
          ? React.cloneElement(children, {
              scrollcontainerref: innerRef,
            } as any)
          : children}
      </div>

      {/* Inner shadow on its own layer so scrolling doesn't repaint it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 z-[3] rounded shadow-[inset_0_4px_10px_rgba(0,0,0,0.25)]"
      />

      {isLoading ? <BookLoader /> : null}
    </div>
  );
}
