import { redirect } from "next/navigation";
import { getAuthHandlerServer } from "../(utils)/authHandler/authHandlerServer";
import { getArticles, ARTICLES_SORTABLE } from "../(utils)/lib/dataRequest";
import { parseListParams } from "../(utils)/lib/listParams";
import ArticlesClient from "./ArticlesClient";

export const metadata = {
  title: "Makaleler | Yönetim Paneli",
};

export default async function page({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const authData = await getAuthHandlerServer("articles");
  // Check before loading anything: the data is serialised into the page.
  if (!authData.canView) redirect("/admin/classes");

  // One page at a time, without the article texts.
  const query = parseListParams(searchParams, ARTICLES_SORTABLE);
  const articles = await getArticles(
    {
      role: authData.userData?.role ?? "",
      subscriberId: authData.userData?.subscriberId,
    },
    query,
  );

  return (
    <ArticlesClient
      articles={articles}
      query={{ ...query, page: articles.page }}
      sortable={ARTICLES_SORTABLE}
      authData={authData}
    />
  );
}
