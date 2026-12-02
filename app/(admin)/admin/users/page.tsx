import { redirect } from "next/navigation";
import { getAuthHandlerServer } from "../(utils)/authHandler/authHandlerServer";
import { getUsers } from "../(utils)/lib/dataRequest";
import UserClient from "./UserClient";

export const metadata = {
  title: "Kullanıcılar | Yönetim Paneli",
};

export default async function Page() {
  const authData = await getAuthHandlerServer("users");
  // Check before loading anything: the data is serialised into the page.
  if (!authData.canView) redirect("/admin/classes");

  const users = await getUsers({
    role: authData.userData?.role ?? "",
    subscriberId: authData.userData?.subscriberId,
    userId: Number(authData.userData?.id) || undefined,
  });

  return <UserClient users={users} authData={authData} />;
}
