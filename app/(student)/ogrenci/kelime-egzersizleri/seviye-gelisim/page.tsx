import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { authOptions } from "@/app/(auth)/api/auth/authOptions";
import { getStudentAttempts } from "@/app/(student)/ogrenci/(utils)/api/getStudentAttempts";
import { buildLevelUpData } from "@/app/(student)/ogrenci/(utils)/helpers/readingScore";
import LevelUpProgressClient from "@/app/(student)/ogrenci/(utils)/components/levelUpProgress/levelUpProgressClient";

export const metadata: Metadata = {
  title: "Seviye Gelişimi | Etkin Hızlı Okuma",
  description: "Seviye Yükselt egzersizi sonuçlarınız ve gelişiminiz",
};

export default async function Page() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/ogrenci-giris");

  const attempts = await getStudentAttempts(session.user.id, ["FASTVISION"]);
  const data = buildLevelUpData(attempts);

  return <LevelUpProgressClient data={data} />;
}
