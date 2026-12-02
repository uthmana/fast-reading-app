import { redirect } from "next/navigation";
import { getAuthHandlerServer } from "../(utils)/authHandler/authHandlerServer";
import { getCategories } from "../(utils)/lib/dataRequest";
import CategoryClient from "./CategoryClient";

export const metadata = {
  title: "Kategoriler | Yönetim Paneli",
};

export default async function page() {
  const authData = await getAuthHandlerServer("category");
  // Check before loading anything: the data is serialised into the page.
  if (!authData.canView) redirect("/admin/classes");

  const categories = await getCategories({
    role: authData.userData?.role ?? "",
    subscriberId: authData.userData?.subscriberId,
  });

  return <CategoryClient categories={categories} authData={authData} />;
}
