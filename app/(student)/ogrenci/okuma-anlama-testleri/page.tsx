import { getStudentAttempts } from "@/app/(student)/ogrenci/(utils)/api/getStudentAttempts";
import ReadingScoreClient from "@/app/(student)/ogrenci/(utils)/components/readingScoreClient/readingScoreClient";
import { authOptions } from "@/app/(auth)/api/auth/authOptions";
import { buildReadingScoreData } from "@/app/(student)/ogrenci/(utils)/helpers/readingScore";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Okuma-Anlama Testleri | Etkin Hızlı Okuma",
  description: "Hızlı okuma pratik platformu",
};

export default async function page() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/ogrenci-giris");
  const attempts = await getStudentAttempts(session.user.id, ["FASTREADING", "UNDERSTANDING"]);

  const data = buildReadingScoreData(attempts);

  return <ReadingScoreClient data={data} show="all" />;
}
