"use client";

import { LazyMotion, MotionConfig, domAnimation, m } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
};

/**
 * Fades + slides its content up when it scrolls into view.
 *
 * Server and client always render the same `m.div` (with the same
 * initial styles), so hydration matches. Reduced motion is handled by
 * `MotionConfig reducedMotion="user"`: for users who ask for it, framer-motion
 * skips the slide (transform) and only keeps the opacity fade.
 *
 * Uses `LazyMotion` + `m` with only the `domAnimation` feature set, which is
 * much smaller than the full `motion` component bundle.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  y = 40,
  once = true,
}: RevealProps) {
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <m.div
          className={className}
          initial={{ opacity: 0, y }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once, margin: "-80px 0px" }}
          transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </m.div>
      </MotionConfig>
    </LazyMotion>
  );
}
