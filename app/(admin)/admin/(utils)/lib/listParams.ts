/** Page sizes the table offers (see `tablePagination.tsx`). */
export const PAGE_SIZES = [10, 20, 30, 40, 50, 100] as const;

export type ListParams = {
  page: number;
  size: number;
  q: string;
  /** Null: the page's default order. */
  sort: string | null;
  dir: "asc" | "desc";
};

type SearchParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v) ?? "";

/**
 * Reads a server-paged list's URL (`?page=&size=&q=&sort=&dir=`). Anything
 * unexpected falls back to the default: an unknown page size, a sort column
 * not in `sortable`, a page below 1. `q` is trimmed and capped.
 */
export function parseListParams(
  searchParams: SearchParams | undefined,
  sortable: readonly string[],
): ListParams {
  const page = parseInt(first(searchParams?.page), 10);
  const size = parseInt(first(searchParams?.size), 10);
  const sort = first(searchParams?.sort);
  return {
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    size: (PAGE_SIZES as readonly number[]).includes(size) ? size : 10,
    q: first(searchParams?.q).trim().slice(0, 100),
    sort: sortable.includes(sort) ? sort : null,
    dir: first(searchParams?.dir) === "asc" ? "asc" : "desc",
  };
}
