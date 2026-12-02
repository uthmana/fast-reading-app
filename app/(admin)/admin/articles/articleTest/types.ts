/**
 * Shape of `Article.tests` (JSON). Read by the student quiz, fastReadingTest
 * and LessonTestClient, so keep it as is.
 */
export type OptionId = "a" | "b" | "c" | "d";

export type TestQuestion = {
  id: string;
  question: string;
  answer: OptionId | "";
  options: { id: OptionId; text: string }[];
};

export const OPTION_IDS: OptionId[] = ["a", "b", "c", "d"];

/** Turns whatever is stored into a list of 4-option questions. */
export function normalizeTests(tests: unknown): TestQuestion[] {
  if (!Array.isArray(tests)) return [];
  return tests.map((t: any, i: number) => ({
    id: String(t?.id ?? `${Date.now()}-${i}`),
    question: String(t?.question ?? ""),
    answer: OPTION_IDS.includes(t?.answer) ? t.answer : "",
    options: OPTION_IDS.map((id, idx) => ({
      id,
      text: String(
        t?.options?.find((o: any) => o?.id === id)?.text ??
          t?.options?.[idx]?.text ??
          "",
      ),
    })),
  }));
}

export const emptyQuestion = (): TestQuestion => ({
  id: Date.now().toString(),
  question: "",
  answer: "",
  options: OPTION_IDS.map((id) => ({ id, text: "" })),
});
