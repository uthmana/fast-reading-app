import React from "react";

/*
 * The course-finished illustration: a trophy with light rays, sparkles and
 * falling confetti, drawn in SVG and animated with CSS only (no client JS).
 * Illustration colours are raw hex from the brand palette (tailwind.config),
 * like the gauge colours. Everything here is decorative: the "Tebrikler!"
 * heading next to it carries the meaning.
 */

const ORANGE = "#FF7A00"; // brand-secondary-300
const ORANGE_LIGHT = "#FFA94D"; // brand-secondary-150
const ORANGE_DARK = "#CC6200"; // brand-secondary-200
const BLUE = "#3E7CB1"; // brand-primary-50
const BLUE_DARK = "#1D4E89"; // brand-primary-100
const BLUE_LIGHT = "#D6E4F0"; // brand-tertiary-100

/** Polygon points of a star centred on (cx, cy). */
function starPoints(cx: number, cy: number, outer: number, inner: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

const CUP_STAR = starPoints(60, 42, 9, 3.8);

/** Twelve thin light rays around the centre of a 200×200 box. */
const RAYS = Array.from({ length: 12 }, (_, i) => {
  const a = (Math.PI / 6) * i;
  const spread = 0.09;
  const p = (angle: number) =>
    `${(100 + 98 * Math.cos(angle)).toFixed(2)} ${(100 + 98 * Math.sin(angle)).toFixed(2)}`;
  return `M100 100 L${p(a - spread)} L${p(a + spread)} Z`;
});

const SPARKLE_PATH =
  "M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z";

const SPARKLES = [
  { top: "14%", left: "16%", size: 18, delay: "0s" },
  { top: "8%", left: "74%", size: 14, delay: "0.6s" },
  { top: "52%", left: "86%", size: 16, delay: "1.1s" },
  { top: "60%", left: "6%", size: 12, delay: "1.6s" },
];

type Piece = {
  left: string;
  color: string;
  w: number;
  h: number;
  round?: boolean;
  delay: string;
  duration: string;
};

const CONFETTI: Piece[] = [
  { left: "2%", color: ORANGE, w: 8, h: 12, delay: "0s", duration: "3.6s" },
  { left: "8%", color: BLUE_LIGHT, w: 7, h: 7, round: true, delay: "1.2s", duration: "4.2s" },
  { left: "14%", color: ORANGE_LIGHT, w: 6, h: 10, delay: "2.1s", duration: "3.2s" },
  { left: "20%", color: "#FFFFFF", w: 5, h: 5, round: true, delay: "0.5s", duration: "3.8s" },
  { left: "5%", color: BLUE, w: 8, h: 11, delay: "2.8s", duration: "4s" },
  { left: "11%", color: ORANGE, w: 6, h: 6, round: true, delay: "1.6s", duration: "3.4s" },
  { left: "17%", color: BLUE_LIGHT, w: 7, h: 12, delay: "0.2s", duration: "4.4s" },
  { left: "24%", color: ORANGE_LIGHT, w: 6, h: 6, round: true, delay: "2.4s", duration: "3.6s" },
  { left: "80%", color: "#FFFFFF", w: 6, h: 10, delay: "1s", duration: "3.1s" },
  { left: "86%", color: ORANGE, w: 7, h: 7, round: true, delay: "3s", duration: "4.1s" },
  { left: "92%", color: BLUE, w: 6, h: 11, delay: "0.7s", duration: "3.7s" },
  { left: "98%", color: ORANGE_LIGHT, w: 8, h: 12, delay: "1.9s", duration: "3.3s" },
  { left: "77%", color: BLUE_LIGHT, w: 5, h: 5, round: true, delay: "0.3s", duration: "4.3s" },
  { left: "95%", color: ORANGE, w: 6, h: 10, delay: "2.6s", duration: "3.9s" },
];

/**
 * Confetti falling down both sides of the card, clear of the centred text. Place it first inside a `relative
 * overflow-hidden` container; it is hidden for users who prefer reduced motion.
 */
export function Confetti() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 motion-reduce:hidden"
    >
      {CONFETTI.map((p, i) => (
        <span
          key={i}
          className={`absolute -top-4 animate-confetti-fall opacity-0 ${
            p.round ? "rounded-full" : "rounded-[2px]"
          }`}
          style={{
            left: p.left,
            width: p.w,
            height: p.h,
            backgroundColor: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
}

/** The trophy with its glow, rotating rays and twinkling sparkles. */
export function Trophy() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-44 w-44 sm:h-56 sm:w-56">
      <div className="absolute inset-8 rounded-full bg-brand-secondary-300/30 blur-2xl" />

      <svg
        viewBox="0 0 200 200"
        className="absolute inset-0 h-full w-full animate-spin-slow text-white/[0.07] motion-reduce:animate-none"
      >
        {RAYS.map((d, i) => (
          <path key={i} d={d} fill="currentColor" />
        ))}
      </svg>

      {SPARKLES.map((s, i) => (
        <svg
          key={i}
          viewBox="-6 -6 12 12"
          className="absolute animate-sparkle motion-reduce:animate-none"
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            animationDelay: s.delay,
          }}
        >
          <path d={SPARKLE_PATH} fill="#FFFFFF" />
        </svg>
      ))}

      <div className="absolute inset-[18%] animate-trophy-pop motion-reduce:animate-none">
        <div className="h-full w-full animate-trophy-float [animation-delay:0.7s] motion-reduce:animate-none">
          <svg
            viewBox="0 0 120 110"
            className="h-full w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.35)]"
          >
            {/* Handles */}
            <path
              d="M36 28 H25 C20 28 17.5 32 18.5 37 C20.5 47 27.5 53 38 55"
              fill="none"
              stroke={ORANGE_DARK}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M84 28 H95 C100 28 102.5 32 101.5 37 C99.5 47 92.5 53 82 55"
              fill="none"
              stroke={ORANGE_DARK}
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Cup */}
            <path
              d="M34 20 H86 V36 C86 56 75 68 60 70 C45 68 34 56 34 36 Z"
              fill={ORANGE}
            />
            <path
              d="M41 25 H48 V38 C48 50 51 58 56 64 C46 60 41 50 41 38 Z"
              fill={ORANGE_LIGHT}
              opacity="0.85"
            />
            <rect x="30" y="15" width="60" height="7" rx="3.5" fill={ORANGE_LIGHT} />
            <polygon points={CUP_STAR} fill="#FFFFFF" />
            {/* Stem and base */}
            <rect x="55" y="68" width="10" height="12" fill={ORANGE_DARK} />
            <rect x="44" y="79" width="32" height="6" rx="2" fill={ORANGE_LIGHT} />
            <rect x="37" y="85" width="46" height="16" rx="3" fill={BLUE_DARK} />
            <rect x="47" y="90" width="26" height="6" rx="1.5" fill={BLUE} />
          </svg>
        </div>
      </div>
    </div>
  );
}
