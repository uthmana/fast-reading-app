import { redirect } from "next/navigation";
import { Suspense } from "react";
import StudentsPageContent from "./StudentClient";
import { TableSkeleton } from "../(utils)/components/skeletons/skeleton";
import { getAuthHandlerServer } from "../(utils)/authHandler/authHandlerServer";
import { getStudents } from "../(utils)/lib/dataRequest";

export const metadata = {
  title: "Öğrenciler | Yönetim Paneli",
};

export default async function Page() {
  const authData = await getAuthHandlerServer("students");
  // Check before loading anything: the data is serialised into the page.
  if (!authData.canView) redirect("/admin/classes");

  const students = await getStudents({
    role: authData.userData?.role ?? "",
    subscriberId: authData.userData?.subscriberId,
    userId: Number(authData.userData?.id) || undefined,
  });

  return (
    <Suspense fallback={<TableSkeleton />}>
      <StudentsPageContent authData={authData} studentsRawData={students} />
    </Suspense>
  );
}
