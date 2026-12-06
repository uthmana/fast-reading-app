"use server";

import { requireAuth, STAFF } from "@/app/(auth)/api/auth/apiAuth";
import { canViewPage } from "../(utils)/authHandler/authPermissions";
import { getArticles, ARTICLES_SORTABLE } from "../(utils)/lib/dataRequest";
import { parseListParams } from "../(utils)/lib/listParams";

/**
 * Every row matching the table's search and sort, for the Excel export
 * (the page itself only loads one page). Same role/kurum scope as the page;
 * the arguments come from the browser, so they are parsed again here.
 */
export async function exportArticles(query: { q?: string; sort?: string; dir?: string }) {
  const auth = await requireAuth(STAFF);
  if (auth.error || !canViewPage(auth.user.role, "/admin/articles")) {
    throw new Error("Yetkisiz erişim");
  }
  const { q, sort, dir } = parseListParams(
    { q: query?.q, sort: query?.sort, dir: query?.dir },
    ARTICLES_SORTABLE,
  );
  const { rows } = await getArticles(
    { role: auth.user.role, subscriberId: auth.user.subscriberId },
    { q, sort, dir },
  );
  return rows;
}
