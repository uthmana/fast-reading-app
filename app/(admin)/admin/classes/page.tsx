import { redirect } from "next/navigation";
import { getAuthHandlerServer } from "../(utils)/authHandler/authHandlerServer";
import { getClasses } from "../(utils)/lib/dataRequest";
import ClassesClient from "./ClassesClient";

export const metadata = {
  title: "Sınıflar | Yönetim Paneli",
};

export default async function page() {
  const authData = await getAuthHandlerServer("classes");
  // Check before loading anything: the data is serialised into the page.
  if (!authData.canView) redirect("/kurum-giris");
  const classes = await getClasses({
    role: authData.userData?.role ?? "",
    subscriberId: authData.userData?.subscriberId,
    userId: Number(authData.userData?.id) || undefined,
  });

  return <ClassesClient classes={classes} authData={authData} />;
}
