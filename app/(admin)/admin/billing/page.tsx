import { redirect } from "next/navigation";
import { getAuthHandlerServer } from "../(utils)/authHandler/authHandlerServer";
import { getBillings } from "../(utils)/lib/dataRequest";
import BillingClient from "./BillingClient";

export const metadata = {
  title: "Cari Hareketler | Yönetim Paneli",
};

export default async function page() {
  const authData = await getAuthHandlerServer("billing");
  // Check before loading anything: the data is serialised into the page.
  if (!authData.canView) redirect("/admin/classes");

  const billings = await getBillings({
    role: authData.userData?.role ?? "",
    subscriberId: authData.userData?.subscriberId,
    userId: Number(authData.userData?.id) || undefined,
  });

  return <BillingClient billings={billings} authData={authData} />;
}
