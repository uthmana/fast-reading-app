"use client";

import dynamic from "next/dynamic";

// Client-only: the demo runs timers, so skip SSR and show a same-size skeleton.
const ProductDemo = dynamic(() => import("./productDemo/productDemo"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="h-[378px] animate-pulse rounded-[2rem] bg-white/10 ring-1 ring-white/20 sm:h-[428px]"
    />
  ),
});

/** Hero right column: a compact live preview of the real exercises. */
export default function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[520px] md:ml-auto">
      {/* Glow rings */}
      <div className="absolute inset-0 -z-10 scale-110 rounded-[2rem] bg-[radial-gradient(circle_at_50%_50%,rgba(255,122,0,0.35),transparent_62%)] blur-2xl" />
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] border border-white/20" />
      <div className="absolute -inset-12 -z-10 rounded-full border border-white/10" />

      <ProductDemo variant="compact" />
    </div>
  );
}
