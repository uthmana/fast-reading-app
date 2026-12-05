"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import GroupReading from "@/app/(ogrenci)/ogrenci/(utils)/components/exercises/reading/groupReading";
import ReadingFocusedBlock from "@/app/(ogrenci)/ogrenci/(utils)/components/exercises/reading/readingFocusedBlock";
import Tachistoscope from "@/app/(ogrenci)/ogrenci/(utils)/components/exercises/words/fastVision";
import SpeedTestScene from "./speedTestScene";
import EyeMuscleScene from "./eyeMuscleScene";
import WoodFrame from "./woodFrame";
import {
  demoArticle,
  demoScenes,
  demoWordList,
  END_PAUSE_MS,
  eyeScene,
  frameMs,
  sceneWpm,
  type DemoScene,
} from "./demoContent";

type Variant = "full" | "compact";
type Theme = "light" | "dark";

/** Frame colours only; the wooden board and the exercise stay as in the app. */
const THEME = {
  light: {
    root: "bg-white ring-white/30",
    chrome: "border-brand-tertiary-100 bg-brand-tertiary-10",
    url: "bg-white text-gray-500 ring-brand-tertiary-100",
    live: "bg-brand-secondary-50 text-brand-secondary-200",
    tabActive:
      "bg-brand-primary-100 text-white shadow-[0_8px_20px_-10px_rgba(29,78,137,0.8)]",
    tabIdle:
      "bg-brand-tertiary-10 text-brand-primary-150 hover:bg-brand-tertiary-50",
    tabTrack: "bg-black/10",
    strip: "bg-gradient-to-r from-brand-primary-150 to-brand-primary-100",
  },
  dark: {
    root: "bg-brand-primary-200 ring-white/15",
    chrome: "border-white/10 bg-brand-primary-150",
    url: "bg-white/5 text-brand-tertiary-100/80 ring-white/10",
    live: "bg-brand-secondary-150/15 text-brand-secondary-150",
    tabActive:
      "bg-white text-brand-primary-150 shadow-[0_8px_20px_-10px_rgba(0,0,0,0.6)]",
    tabIdle: "bg-white/5 text-brand-tertiary-50 hover:bg-white/10",
    tabTrack: "bg-white/10",
    strip: "bg-white/5 ring-1 ring-white/10",
  },
} satisfies Record<Theme, Record<string, string>>;

const BOARD_HEIGHT: Record<Variant, string> = {
  full: "h-[440px] sm:h-[380px]",
  compact: "h-[260px] sm:h-[300px]",
};

/** [mobile, sm+] board font sizes per variant. */
const BOARD_FONT: Record<Variant, [string, string]> = {
  full: ["16", "22"],
  compact: ["16", "18"],
};

/**
 * The compact (hero) demo only plays the scenes that read well at small size,
 * starting with Grup Okuma so the first frame shows text, not an empty board,
 * and ending with an eye exercise (hero only, see `eyeScene`).
 */
const COMPACT_SCENES = (["grup", "hizli-gorme", "goz-kaslari"] as const).map(
  (id) => [...demoScenes, eyeScene].find((s) => s.id === id)!,
);

/** Font size (px string, as the real exercises expect) for the board width. */
function useBoardFont([small, large]: [string, string]) {
  const [font, setFont] = useState(small);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 640px)");
    const update = () => setFont(query.matches ? large : small);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [small, large]);
  return font;
}

/** True while the element is on screen; scenes only run while visible. */
function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

/**
 * Self-playing preview of the student exercise screen. It runs the real
 * exercise components with fixed demo settings and cycles through them.
 * Nothing is recorded: every exercise callback only advances the demo.
 */
export default function ProductDemo({
  variant = "full",
  theme = "light",
}: {
  variant?: Variant;
  theme?: Theme;
}) {
  const t = THEME[theme];
  const compact = variant === "compact";
  const scenes = compact ? COMPACT_SCENES : demoScenes;
  const rootRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(rootRef);
  const font = useBoardFont(BOARD_FONT[variant]);

  const [sceneIndex, setSceneIndex] = useState(0);
  // Bumped on every scene start so stale callbacks from a previous run are ignored.
  const [run, setRun] = useState(0);
  const runRef = useRef(run);
  runRef.current = run;

  // Visitors can stop the animation (WCAG 2.2.2: moving content needs a pause control).
  const [paused, setPaused] = useState(false);

  const scene = scenes[sceneIndex];
  const playing = inView && !reduceMotion && !paused;

  const goTo = useCallback(
    (index: number) => {
      setSceneIndex(index % scenes.length);
      setRun((r) => r + 1);
    },
    [scenes.length],
  );

  const next = useCallback(
    (fromRun: number) => {
      if (fromRun !== runRef.current) return;
      goTo(sceneIndex + 1);
    },
    [goTo, sceneIndex],
  );

  // Backstop timer per scene; also restarts the scene when it comes back into view.
  useEffect(() => {
    if (!playing) return;
    const startedRun = run;
    const timer = window.setTimeout(
      () => next(startedRun),
      scene.maxDurationMs,
    );
    return () => window.clearTimeout(timer);
  }, [playing, run, scene.maxDurationMs, next]);

  useEffect(() => {
    boardRef.current?.scrollTo({ top: 0 });
  }, [run]);

  const finish = () => {
    const startedRun = run;
    // Small pause on the last frame before moving on.
    window.setTimeout(() => next(startedRun), END_PAUSE_MS);
  };

  const controls = {
    categorySelect: "",
    articleSelect: "",
    font,
    level: scene.level ?? 1,
    wordsPerFrame: scene.wordsPerFrame ?? 1,
  };

  const renderScene = () => {
    if (!playing) return <StillFrame font={font} sceneId={scene.id} />;
    switch (scene.id) {
      case "grup":
        return (
          <GroupReading
            key={run}
            article={demoArticle}
            controls={controls}
            onFinishTest={finish}
            scrollcontainerref={boardRef}
            className="text-gray-900"
          />
        );
      case "odakli":
        return (
          <ReadingFocusedBlock
            key={run}
            article={demoArticle}
            controls={controls}
            onFinishTest={finish}
            scrollcontainerref={boardRef}
          />
        );
      case "hizli-gorme":
        return (
          <Tachistoscope
            key={run}
            className="min-h-full"
            controls={{
              // Prop is typed 1–10 but speedMap (and the exercise) support up to 27.
              level: scene.level as 10,
              wordsPerFrame: 1,
              font: String(Number(font) + 18),
              wordList: demoWordList,
            }}
            onComplete={finish}
          />
        );
      case "hiz-testi":
        return <SpeedTestScene key={run} onDone={finish} />;
      case "goz-kaslari":
        return <EyeMuscleScene key={run} onDone={finish} />;
    }
  };

  return (
    <div
      ref={rootRef}
      role="region"
      className={`overflow-hidden rounded-[2rem] text-left shadow-[0_40px_80px_-40px_rgba(3,20,45,0.8)] ring-1 ${t.root}`}
      aria-label="Egzersiz ekranı önizlemesi"
    >
      <p className="sr-only">
        Öğrenci egzersiz ekranının otomatik oynayan önizlemesi:{" "}
        {scenes.map((s) => s.label).join(", ")} egzersizleri sırayla
        gösterilir.
      </p>
      {/* Browser chrome */}
      <div className={`flex items-center gap-3 border-b px-4 py-3 ${t.chrome}`}>
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        </div>
        <div
          className={`mx-auto hidden max-w-sm flex-1 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs ring-1 ${t.url} ${
            compact ? "" : "sm:flex"
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="h-3.5 w-3.5"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 2a4 4 0 0 0-4 4v2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1V6a4 4 0 0 0-4-4Zm2 6V6a2 2 0 1 0-4 0v2h4Z"
              clipRule="evenodd"
            />
          </svg>
          happybrains.com.tr/ogrenci
        </div>
        <span
          className={`ml-auto rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${t.live}`}
        >
          Canlı önizleme
        </span>
        {!reduceMotion && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? "Önizlemeyi oynat" : "Önizlemeyi duraklat"}
            title={paused ? "Oynat" : "Duraklat"}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary-150 ${t.live}`}
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor">
              {paused ? (
                <path d="M6 4.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 6 4.5Z" />
              ) : (
                <path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" />
              )}
            </svg>
          </button>
        )}
      </div>

      <div className={compact ? "p-3 sm:p-4" : "p-4 sm:p-6"}>
        {compact ? (
          <CompactHeader scene={scene} playing={playing} run={run} />
        ) : (
        /* Scene tabs with progress */
        <div
          role="tablist"
          aria-label="Egzersizler"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {demoScenes.map((item, index) => {
            const active = index === sceneIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => goTo(index)}
                className={`relative overflow-hidden rounded-xl px-3 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 ${
                  active ? t.tabActive : t.tabIdle
                }`}
              >
                {item.label}
                <span className={`absolute inset-x-0 bottom-0 h-1 ${t.tabTrack}`}>
                  {active && playing && (
                    <span
                      key={run}
                      className="demo-progress block h-full bg-brand-secondary-150"
                      style={{ animationDuration: `${item.durationMs}ms` }}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
        )}

        {/* Exercise board */}
        <WoodFrame
          innerRef={boardRef}
          className={`${compact ? "mt-3" : "mt-4"} ${BOARD_HEIGHT[variant]}`}
        >
          <div key={run} aria-hidden="true" className="demo-fade-in h-full">
            {renderScene()}
          </div>
        </WoodFrame>

        {!compact && (
          <SettingsStrip scene={scene} font={font} className={t.strip} />
        )}
      </div>
    </div>
  );
}

/** Hero variant: current exercise name, its speed and a progress bar. */
function CompactHeader({
  scene,
  playing,
  run,
}: {
  scene: DemoScene;
  playing: boolean;
  run: number;
}) {
  const wpm = sceneWpm(scene);
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-brand-primary-150">
          {scene.label}
        </p>
        {wpm && (
          <span className="rounded-lg bg-brand-primary-100 px-2.5 py-1 text-xs font-semibold text-white">
            ≈ {wpm} kelime/dk
          </span>
        )}
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-brand-tertiary-50">
        {playing && (
          <span
            key={run}
            className="demo-progress block h-full bg-brand-secondary-150"
            style={{ animationDuration: `${scene.durationMs}ms` }}
          />
        )}
      </div>
    </div>
  );
}

/** Read-only version of the real exercise control panel. */
function SettingsStrip({
  scene,
  font,
  className,
}: {
  scene: DemoScene;
  font: string;
  className: string;
}) {
  const wpm = sceneWpm(scene);
  const items =
    scene.id === "hiz-testi"
      ? [
          { label: "Test", value: "Okuma + anlama" },
          { label: "Ölçülen", value: "Kelime/dk" },
          { label: "Kayıt", value: "İlerleme raporu" },
        ]
      : [
          { label: "Kelime sayısı", value: String(scene.wordsPerFrame) },
          { label: "Hız", value: `${frameMs(scene.level ?? 1)} ms` },
          { label: "Font", value: font },
        ];

  return (
    <div
      className={`mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-2xl px-5 py-3 text-center text-white ${className}`}
    >
      {items.map((item) => (
        <div key={item.label} className="min-w-[90px] text-center">
          <p className="text-[11px] uppercase tracking-wider text-brand-tertiary-100/80">
            {item.label}
          </p>
          <p className="font-semibold">{item.value}</p>
        </div>
      ))}
      {wpm && (
        <p className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold ring-1 ring-white/15">
          ≈ {wpm} kelime/dk
        </p>
      )}
    </div>
  );
}

/** Static first frame of the current scene, for reduced motion / off-screen. */
function StillFrame({ font, sceneId }: { font: string; sceneId: DemoScene["id"] }) {
  const size = Number(font);

  if (sceneId === "hizli-gorme") {
    return (
      <div className="flex h-full items-center justify-center font-semibold" style={{ fontSize: size + 18 }}>
        {demoWordList[0]}
      </div>
    );
  }

  if (sceneId === "goz-kaslari") {
    // Type 2 starts at the top-left corner.
    return (
      <div className="relative h-full">
        <div
          className="absolute left-[14px] top-0 h-12 w-12 bg-[url('/images/objects/icon1.png')] bg-contain bg-no-repeat"
        />
      </div>
    );
  }

  if (sceneId === "hiz-testi") {
    return (
      <div className="px-4 py-4 text-[15px] leading-relaxed text-gray-800 sm:text-lg">
        <p className="mb-2 text-sm font-semibold text-brand-primary-150">Okuma Hızı Testi</p>
        {demoArticle.description}
      </div>
    );
  }

  const words = demoArticle.description.split(/\s+/);
  const groupSize = sceneId === "odakli" ? 2 : 3;
  return (
    <div className="px-4 py-5 text-gray-900" style={{ fontSize: size, lineHeight: `${size * 1.5}px` }}>
      <span className="rounded-sm bg-brand-primary-100 px-0.5 text-white">
        {words.slice(0, groupSize).join(" ")}
      </span>{" "}
      {/* Odaklı Okuma hides the rest of the text; Grup Okuma dims it */}
      <span className={sceneId === "odakli" ? "opacity-0" : "opacity-15"}>
        {words.slice(groupSize).join(" ")}
      </span>
    </div>
  );
}
