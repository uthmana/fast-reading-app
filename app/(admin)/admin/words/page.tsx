import { redirect } from "next/navigation";
import { getAuthHandlerServer } from "../(utils)/authHandler/authHandlerServer";
import { getWords } from "../(utils)/lib/dataRequest";
import WordsClient from "./WordsClient";

export const metadata = {
  title: "Kelimeler | Yönetim Paneli",
};

export default async function page() {
  const authData = await getAuthHandlerServer("words");
  // Check before loading anything: the data is serialised into the page.
  if (!authData.canView) redirect("/admin/classes");

  const words = await getWords({
    role: authData.userData?.role ?? "",
    subscriberId: authData.userData?.subscriberId,
  });

  return <WordsClient words={words} authData={authData} />;
}
