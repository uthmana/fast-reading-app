import {
  frameTransitionDuration,
  speedMap,
} from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";

/** ~50 words: long enough to show movement, short enough to finish in ~10s. */
export const demoArticle = {
  id: "landing-demo",
  title: "Hızlı Okuma",
  description:
    "Hızlı okuma, gözlerin kelimeleri tek tek değil gruplar hâlinde görmesini sağlar. Düzenli egzersizlerle göz hareketleri azalır, dikkat metinde kalır ve anlama güçlenir. Her gün birkaç dakikalık çalışma, okuma alışkanlığınızı adım adım değiştirir. Böylece ders kitaplarını, makaleleri ve sınav sorularını daha kısa sürede, daha iyi anlayarak okuyabilirsiniz.",
  tests: null,
};

/** Short words shown one at a time in the Hızlı Görme scene. */
export const demoWordList = [
  "kitap",
  "odak",
  "hız",
  "anlam",
  "dikkat",
  "başarı",
];

export type SceneId =
  | "grup"
  | "odakli"
  | "hizli-gorme"
  | "hiz-testi"
  | "goz-kaslari";

export type DemoScene = {
  id: SceneId;
  label: string;
  /** Mirrors the real control panel; null where a setting doesn't apply. */
  level: number | null;
  wordsPerFrame: number | null;
  /** Expected run time; drives the tab progress bar. */
  durationMs: number;
  /** Backstop in case the exercise never reports it finished. */
  maxDurationMs: number;
};

/** Milliseconds per frame for a level, from the real exercise speed table. */
export const frameMs = (level: number) => speedMap[level] ?? 1000;

const articleWords = demoArticle.description.trim().split(/\s+/).length;
/** Pause on the last frame before the demo moves on (see productDemo). */
export const END_PAUSE_MS = 600;
// Exercises report "finished" ~500ms after their last frame.
const readingDuration = (level: number, wordsPerFrame: number) =>
  Math.ceil(articleWords / wordsPerFrame) * frameMs(level) + 500 + END_PAUSE_MS;
const flashDuration = (level: number) =>
  demoWordList.length * (frameMs(level) + frameTransitionDuration) +
  END_PAUSE_MS;

const scene = (
  id: SceneId,
  label: string,
  level: number | null,
  wordsPerFrame: number | null,
  durationMs: number,
): DemoScene => ({
  id,
  label,
  level,
  wordsPerFrame,
  durationMs,
  maxDurationMs: durationMs + 2500,
});

export const demoScenes: DemoScene[] = [
  scene("hizli-gorme", "Hızlı Görme", 18, 1, flashDuration(18)),
  scene("grup", "Grup Okuma", 22, 3, readingDuration(22, 3)),
  scene("odakli", "Odaklı Okuma", 23, 2, readingDuration(23, 2)),
  // Speed test: 4.8s reading animation + 4.5s result card + end pause.
  scene("hiz-testi", "Hız Testi", null, null, 4800 + 4500 + END_PAUSE_MS),
];

/** Göz Kaslarını Geliştirme: one lap of the board edge (type 2 has 8 stops). */
export const EYE_LEVEL = 16;
export const EYE_STEPS = 8;
export const eyeRunMs = EYE_STEPS * frameMs(EYE_LEVEL);

/** Hero-only scene; kept out of `demoScenes` so the full demo keeps its 4 tabs. */
export const eyeScene = scene(
  "goz-kaslari",
  "Göz Kaslarını Geliştirme",
  EYE_LEVEL,
  null,
  eyeRunMs + END_PAUSE_MS,
);

/** Words per minute produced by the scene's own settings (not a claim). */
export const sceneWpm = (scene: DemoScene) =>
  scene.level && scene.wordsPerFrame && scene.id !== "hizli-gorme"
    ? Math.round((scene.wordsPerFrame * 60000) / frameMs(scene.level))
    : null;
