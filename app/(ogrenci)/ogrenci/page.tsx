import { getStudentUser } from "@/app/(ogrenci)/ogrenci/(utils)/api/getStudentUser";
import { getStudentAttempts } from "@/app/(ogrenci)/ogrenci/(utils)/api/getStudentAttempts";
import { getProgressSummary } from "@/app/(ogrenci)/ogrenci/(utils)/api/getProgressSummary";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/(auth)/api/auth/authOptions";
import { redirect } from "next/navigation";
import HomeClient from "./(utils)/homeClient";

export const metadata = {
  title: "Ana sayfa | Etkin Hızlı Okuma",
  description: "Hızlı okuma pratik platformu",
};

export default async function Page() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/ogrenci-giris");

  const [user, attempts, progressSummary] = await Promise.all([
    getStudentUser(session.user.id),
    getStudentAttempts(session.user.id, [
      "FASTREADING",
      "UNDERSTANDING",
      "FASTVISION",
    ]),
    getProgressSummary(Number(session.user.student?.id) || null),
  ]);

  return (
    <HomeClient
      user={user}
      attempts={attempts}
      progressSummary={progressSummary}
    />
  );
}
