import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { authOptions } from "@/app/(auth)/api/auth/authOptions";
import { getStudentUser } from "@/app/(ogrenci)/ogrenci/(utils)/api/getStudentUser";
import { buildLevelUpData } from "@/app/(ogrenci)/ogrenci/(utils)/helpers/readingScore";
import LevelUpProgressClient from "@/app/(ogrenci)/ogrenci/(utils)/components/levelUpProgress/levelUpProgressClient";

export const metadata: Metadata = {
  title: "Seviye Gelişimi | Etkin Hızlı Okuma",
  description: "Seviye Yükselt egzersizi sonuçlarınız ve gelişiminiz",
};

export default async function Page() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/ogrenci-giris");

  const user = await getStudentUser(session.user.id);
  const data = buildLevelUpData(user?.Student?.attempts);

  return <LevelUpProgressClient data={data} />;
}
