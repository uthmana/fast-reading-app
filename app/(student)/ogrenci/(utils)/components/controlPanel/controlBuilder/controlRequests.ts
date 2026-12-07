import { fetchData } from "@/app/(student)/ogrenci/(utils)/lib/fetchData/fetchData";
import type { Option } from "./types";

const byName = (a: Option, b: Option) => a.name.localeCompare(b.name, "tr");

let categoryOptions: Promise<Option[]> | null = null;

/**
 * Categories for the student's study group. Shared by every mounted panel (the
 * page and the fullscreen view), so the list loads once per page visit.
 */
export const getCategoryOptions = (): Promise<Option[]> => {
  categoryOptions ??= fetchData({ apiPath: "/api/category?studygroup=true" })
    .then((data: { title: string; id: number }[] | null) =>
      (data ?? [])
        .map((item) => ({ name: item.title, value: String(item.id) }))
        .sort(byName),
    )
    .catch((error) => {
      categoryOptions = null; // let the next mount retry
      throw error;
    });
  return categoryOptions;
};

/** Articles of a category (titles only); `hasQuestion` limits them to comprehension tests. */
export const getArticleOptionsByCategoryId = async (
  id: string,
  hasQuestion: boolean,
  signal?: AbortSignal,
): Promise<Option[]> => {
  const data: { title: string; id: number }[] | null = await fetchData({
    apiPath: `/api/articles?categoryId=${encodeURIComponent(id)}&hasQuestion=${hasQuestion}`,
    signal,
  });
  return (data ?? [])
    .map((item) => ({ name: item.title, value: String(item.id) }))
    .sort(byName);
};

/** One article with its text and questions (without answers for students). */
export const getArticleById = (id: string, signal?: AbortSignal) =>
  fetchData({
    apiPath: `/api/articles?id=${encodeURIComponent(id)}`,
    signal,
  });

const getWords = (
  where: Record<string, number>,
  extra: string,
  signal?: AbortSignal,
): Promise<string[] | null> =>
  fetchData({
    apiPath: `/api/words?where=${encodeURIComponent(JSON.stringify(where))}&onlywords=true${extra}`,
    signal,
  });

/** Words with `letterCount` letters (one word per entry). */
export const getWordListByLetterCount = (
  letterCount: number,
  signal?: AbortSignal,
) => getWords({ lpw: letterCount, wpc: 1 }, "", signal);

/** Entries made of `wordCount` words. */
export const getWordListPerCount = (wordCount: number, signal?: AbortSignal) =>
  getWords({ wpc: wordCount || 1 }, "", signal);

/** Like `getWordListPerCount`, but at most 20 entries. */
export const getWordListPerCountWithLimit = (
  wordCount: number,
  signal?: AbortSignal,
) => getWords({ wpc: wordCount || 1 }, "&limit=20", signal);
