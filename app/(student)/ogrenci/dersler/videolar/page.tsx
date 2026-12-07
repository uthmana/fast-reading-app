import { getProgressSummary } from "@/app/(student)/ogrenci/(utils)/api/getProgressSummary";
import { authOptions } from "@/app/(auth)/api/auth/authOptions";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import VideoLessonClient from "./VideoLessonClient";

export const metadata = {
  title: "Videolar | Etkin Hızlı Okuma",
  description: "Hızlı okuma pratik platformu",
};

export default async function page() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/ogrenci-giris");
  const progressSummary = JSON.parse(
    JSON.stringify(await getProgressSummary(Number(session.user.student?.id) || null)),
  );

  return <VideoLessonClient progressSummary={progressSummary} />;
}
