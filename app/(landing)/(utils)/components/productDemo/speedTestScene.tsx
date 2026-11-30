"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ButtonIcon from "../buttonIcon";
import { demoArticle } from "./demoContent";

/** Simulated reading time for the demo run, in seconds. */
const DEMO_SECONDS = 12;
const READ_PHASE_MS = 4200;
/** Example comprehension shown on the result card (labelled as an example). */
const DEMO_CORRECT = 4;
const DEMO_TOTAL = 5;
/** How long the result card stays before the demo moves on. */
const RESULT_MS = 4500;

const wordCount = demoArticle.description.trim().split(/\s+/).length;
const demoWpm = Math.round((wordCount / DEMO_SECONDS) * 60);

/**
 * Animated walkthrough of the mini speed test: the timer runs while the text
 * is "read", the finish button is pressed, then an example result appears.
 * Nothing is measured or stored; figures come from the demo text itself.
 */
export default function SpeedTestScene({ onDone }: { onDone?: () => void }) {
  const [phase, setPhase] = useState<"reading" | "pressing" | "result">(
    "reading",
  );
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    // Count the timer up to DEMO_SECONDS over the reading phase.
    const tick = window.setInterval(() => {
      setSeconds((s) => Math.min(DEMO_SECONDS, s + 1));
    }, READ_PHASE_MS / DEMO_SECONDS);
    const press = window.setTimeout(() => setPhase("pressing"), READ_PHASE_MS);
    const result = window.setTimeout(
      () => setPhase("result"),
      READ_PHASE_MS + 600,
    );
    const done = window.setTimeout(
      () => onDone?.(),
      READ_PHASE_MS + 600 + RESULT_MS,
    );
    return () => {
      window.clearTimeout(done);
      window.clearInterval(tick);
      window.clearTimeout(press);
      window.clearTimeout(result);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per mount
  }, []);

  if (phase === "result") {
    return (
      <div className="flex h-full demo-fade-in flex-col items-center justify-center gap-4 px-4 text-center">
        <span className="rounded-full bg-brand-secondary-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary-200">
          Örnek sonuç
        </span>
        <div className="grid w-full max-w-md grid-cols-2 gap-3">
          <div className="rounded-2xl bg-brand-tertiary-10 p-4 ring-1 ring-brand-primary-100/10">
            <p className="font-oswald text-3xl font-semibold text-brand-primary-100 sm:text-4xl">
              {demoWpm}
            </p>
            <p className="text-sm text-gray-600">kelime / dakika</p>
          </div>
          <div className="rounded-2xl bg-brand-tertiary-10 p-4 ring-1 ring-brand-primary-100/10">
            <p className="font-oswald text-3xl font-semibold text-brand-primary-100 sm:text-4xl">
              {DEMO_CORRECT}/{DEMO_TOTAL}
            </p>
            <p className="text-sm text-gray-600">anlama sorusu</p>
          </div>
        </div>
        {/* Out of the tab order: the card is gone after a few seconds and the
            demo board is aria-hidden. Real "Başvur" links exist around it. */}
        <Link href="/basvur" tabIndex={-1} className="btn btn-primary btn-sm">
          Kendi hızını ölç
          <ButtonIcon />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3 px-4 py-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-brand-primary-150">
          Okuma Hızı Testi
        </span>
        <span className="rounded-md bg-brand-primary-100 px-2.5 py-1 font-mono text-white">
          Süre: 00:{String(seconds).padStart(2, "0")}
        </span>
      </div>
      <p className="flex-1 overflow-hidden text-[15px] leading-relaxed text-gray-800 sm:text-lg">
        {demoArticle.description}
      </p>
      <div className="flex justify-end">
        <span
          className={`btn btn-navy btn-sm pointer-events-none ${
            phase === "pressing" ? "scale-95 brightness-110" : ""
          }`}
        >
          Bitirdim
        </span>
      </div>
    </div>
  );
}
