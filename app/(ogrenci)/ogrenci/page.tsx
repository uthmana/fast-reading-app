import { getStudentUser } from "@/app/(ogrenci)/ogrenci/(utils)/api/getStudentUser";
import { getProgressSummary } from "@/app/(ogrenci)/ogrenci/(utils)/api/getProgressSummary";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/(auth)/api/auth/authOptions";
import { redirect } from "next/navigation";
import HomeClient from "./(utils)/homeClient";

export const metadata = {
  title: "Ana sayfa | Etkin Hızlı Okuma",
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

export default async function Page() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/ogrenci-giris");

  const [user, progressSummary] = await Promise.all([
    getStudentUser(session.user.id),
    getProgressSummary(Number(session.user.student?.id) || null),
  ]);

  return <HomeClient user={user} progressSummary={progressSummary} />;
}
