import { redirect } from "next/navigation";
import VideosClient from "./videosClient/VideosClient";
import { getAuthHandlerServer } from "../(utils)/authHandler/authHandlerServer";
import { getMenuVideos } from "../(utils)/lib/dataRequest";

export const metadata = {
  title: "Videolar | Yönetim Paneli",
};

export default async function VideosPage() {
  const authData = await getAuthHandlerServer("videos");
  // Check before loading anything: the data is serialised into the page.
  if (!authData.canView) redirect("/admin/classes");
  const videoItems = await getMenuVideos();

  return <VideosClient videoItems={videoItems} authData={authData} />;
}
