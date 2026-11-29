import { redirect } from "next/navigation";
import { getAuthHandlerServer } from "./(utils)/authHandler/authHandlerServer";
import { getDashboardStats } from "./(utils)/lib/dataRequest";
import DashboardClient from "./DashboardClient";

export const metadata = {
  title: "Panel | Yönetim Paneli",
};

// Stats must be fresh on every visit.
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const authData = await getAuthHandlerServer("dashboard");
  const role = authData.userData?.role;

  // The dashboard shows global data: only ADMIN may see it.
  if (role === "SUBSCRIBER" || role === "TEACHER" || !authData.canView) {
    redirect("/admin/classes");
  }

  const data = await getDashboardStats();
  return <DashboardClient data={data} />;
}
