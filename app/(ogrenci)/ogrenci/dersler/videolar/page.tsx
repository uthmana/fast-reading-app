import { getProgressSummary } from "@/app/(ogrenci)/ogrenci/(utils)/api/getProgressSummary";
import { authOptions } from "@/app/(auth)/api/auth/authOptions";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import VideoLessonClient from "./VideoLessonClient";

export const metadata = {
  title: "Videolar | Etkin Hızlı Okuma",
  description: "Hızlı okuma pratik platformu",
  manifest: "/favicons/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicons/favicon.ico" },
      { url: "/favicons/favicon-16x16.png", sizes: "16x16" },
      { url: "/favicons/favicon-32x32.png", sizes: "32x32" },
    ],
    apple: "/favicons/apple-touch-icon.png",
  },
};

export default async function page() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/ogrenci-giris");
  const progressSummary = JSON.parse(
    JSON.stringify(await getProgressSummary(Number(session.user.student?.id) || null)),
  );

  return <VideoLessonClient progressSummary={progressSummary} />;
}
