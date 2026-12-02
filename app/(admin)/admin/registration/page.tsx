import { redirect } from "next/navigation";
import { getAuthHandlerServer } from "../(utils)/authHandler/authHandlerServer";
import { getRegistrations } from "../(utils)/lib/dataRequest";
import RegistrationClient from "./RegistrationClient";

export const metadata = {
  title: "Başvurlar | Yönetim Paneli",
};

export default async function page() {
  const authData = await getAuthHandlerServer("registration");
  // Check before loading anything: the data is serialised into the page.
  if (!authData.canView) redirect("/admin/classes");
  const registrations = await getRegistrations();

  return (
    <RegistrationClient registrations={registrations} authData={authData} />
  );
}
