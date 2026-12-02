import { redirect } from "next/navigation";
import { getAuthHandlerServer } from "../(utils)/authHandler/authHandlerServer";
import DataTransfersClient from "./dataTransfersClient/DataTransfersClient";

export const metadata = {
  title: "Veri Aktarımları | Yönetim Paneli",
};

export default async function DataTransfersPage() {
  // ADMIN only (the API checks this too); others land on their first page.
  const { canView } = await getAuthHandlerServer("datatransfers");
  if (!canView) redirect("/admin/classes");

  return <DataTransfersClient />;
}
