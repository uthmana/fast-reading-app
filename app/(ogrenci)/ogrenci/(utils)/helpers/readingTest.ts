/*
 * Reading test maths shared by the student page and /api/attempts, so the
 * score a student sees is the one the server saves. No browser-only imports:
 * API routes load this file.
 */

/** Faster than this the student stopped before reading the text. */
export const MAXIMUM_READING_SPEED = 2000; // words per minute

export const countWords = (text: string) => {
  if (!text || typeof text !== "string") return 0;
  return text.trim().split(/\s+/).length;
};

export const calculateReadingSpeed = (wordCount: number, seconds: number) => {
  if (
    typeof wordCount !== "number" ||
    typeof seconds !== "number" ||
    seconds <= 0
  ) {
    throw new Error(
      "Invalid input: wordCount and seconds must be positive numbers",
    );
  }

  const speed = (wordCount * 60) / seconds;
  return Math.round(speed);
};

type CorrectAnswer = Record<string, string>;

/** Percentage (0–100) of `values` (question index → option id) that match. */
export const calculateQuizScore = (
  values: Record<string, string>,
  correctAnswers: CorrectAnswer[],
): number => {
  if (correctAnswers.length === 0) return 0;

  const correctCount = correctAnswers.reduce((count, answer) => {
    const [key, correctValue] = Object.entries(answer)[0];

    return count + (values[key] === correctValue ? 1 : 0);
  }, 0);

  return Math.round((correctCount / correctAnswers.length) * 100);
};

/** A comprehension question as stored in `Article.tests`. */
export type ArticleQuestion = {
  id?: string;
  question?: string;
  options?: { id: string; text: string }[];
  answer?: string;
};

/** Questions without their `answer`, for anything sent to a student. */
export const stripAnswers = (tests: unknown) =>
  Array.isArray(tests)
    ? tests.map((item: ArticleQuestion) => {
        const { answer: _answer, ...question } = item ?? {};
        return question;
      })
    : tests;

/** The article with its questions' answers removed. */
export const withoutAnswers = <T extends { tests?: unknown }>(article: T): T =>
  article && "tests" in article
    ? { ...article, tests: stripAnswers(article.tests) }
    : article;
