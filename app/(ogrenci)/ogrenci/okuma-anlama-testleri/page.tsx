import { getStudentAttempts } from "@/app/(ogrenci)/ogrenci/(utils)/api/getStudentAttempts";
import ReadingScoreClient from "@/app/(ogrenci)/ogrenci/(utils)/components/readingScoreClient/readingScoreClient";
import { authOptions } from "@/app/(auth)/api/auth/authOptions";
import { buildReadingScoreData } from "@/app/(ogrenci)/ogrenci/(utils)/helpers/readingScore";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Okuma-Anlama Testleri | Etkin Hızlı Okuma",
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
  const attempts = await getStudentAttempts(session.user.id, ["FASTREADING", "UNDERSTANDING"]);

  const data = buildReadingScoreData(attempts);

  return <ReadingScoreClient data={data} show="all" />;
}
