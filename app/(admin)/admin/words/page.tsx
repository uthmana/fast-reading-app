import { redirect } from "next/navigation";
import { getAuthHandlerServer } from "../(utils)/authHandler/authHandlerServer";
import { getWords, WORDS_SORTABLE } from "../(utils)/lib/dataRequest";
import { parseListParams } from "../(utils)/lib/listParams";
import WordsClient from "./WordsClient";

export const metadata = {
  title: "Kelimeler | Yönetim Paneli",
};

export default async function page({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const authData = await getAuthHandlerServer("words");
  // Check before loading anything: the data is serialised into the page.
  if (!authData.canView) redirect("/admin/classes");

  // One page at a time: there are thousands of words.
  const query = parseListParams(searchParams, WORDS_SORTABLE);
  const words = await getWords(
    {
      role: authData.userData?.role ?? "",
      subscriberId: authData.userData?.subscriberId,
    },
    query,
  );

  return (
    <WordsClient
      words={words}
      query={{ ...query, page: words.page }}
      sortable={WORDS_SORTABLE}
      authData={authData}
    />
  );
}
