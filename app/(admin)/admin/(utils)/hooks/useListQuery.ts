import { useCallback, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ListQueryPatch } from "../components/tableBuilder";

/**
 * Updates a server-paged list's URL (`?page=&size=&q=&sort=&dir=`), which
 * re-runs the page on the server. Back and forward move between pages.
 * `isPending` is true until the new rows arrive. A new search, sort or page
 * size starts again at page 1.
 */
export function useListQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const onChange = useCallback(
    (patch: ListQueryPatch) => {
      const params = new URLSearchParams(searchParams.toString());
      const set = (key: string, value: string | number | null | undefined) => {
        if (value === null || value === undefined || value === "") {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      };

      if ("q" in patch) set("q", patch.q?.trim());
      if ("sort" in patch) {
        set("sort", patch.sort);
        set("dir", patch.sort ? patch.dir : null);
      }
      if ("size" in patch) set("size", patch.size);
      const resetPage = "q" in patch || "sort" in patch || "size" in patch;
      set("page", resetPage ? null : patch.page === 1 ? null : patch.page);

      const query = params.toString();
      if (query === searchParams.toString()) return;
      const href = query ? `${pathname}?${query}` : pathname;
      startTransition(() => {
        // Paging and sorting go into history (Back returns to them);
        // typing a search replaces the entry instead.
        if ("q" in patch) router.replace(href, { scroll: false });
        else router.push(href, { scroll: false });
      });
    },
    [pathname, router, searchParams],
  );

  return { onChange, isPending };
}
