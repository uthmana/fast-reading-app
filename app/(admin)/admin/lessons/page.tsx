import { redirect } from "next/navigation";
import LessonsClient from "./lessonsClient/LessonsClient";
import { getAuthHandlerServer } from "../(utils)/authHandler/authHandlerServer";
import {
  getDefaultLessons,
  getLessonExerciseCatalog,
} from "../(utils)/lib/dataRequest";

export const metadata = {
  title: "Dersler | Yönetim Paneli",
};

export default async function LessonsPage() {
  const authData = await getAuthHandlerServer("lessons");
  // Check before loading anything: the data is serialised into the page.
  if (!authData.canView) redirect("/admin/classes");
  const [lessons, catalog] = await Promise.all([
    getDefaultLessons(),
    getLessonExerciseCatalog(),
  ]);

  return (
    <LessonsClient
      lessons={JSON.parse(JSON.stringify(lessons))}
      catalog={catalog}
      authData={authData}
    />
  );
}
