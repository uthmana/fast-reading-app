import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/(auth)/api/auth/authOptions";
import { getTestArticle } from "@/app/(ogrenci)/ogrenci/(utils)/api/getTestArticle";
import { getLessonExerciseData } from "@/app/(ogrenci)/ogrenci/(utils)/api/getLessonExerciseData";
import LessonTestClient from "@/app/(ogrenci)/ogrenci/(utils)/components/lessons/lessonTestClient/LessonTestClient";

// Same title and description as the exercise pages.
export { generateExerciseMetadata as generateMetadata } from "@/app/(ogrenci)/ogrenci/(utils)/lib/exercisePage/exercisePage";

export default async function Page({
  searchParams,
  params,
}: {
  searchParams: Promise<{ q?: string; introtest?: string }>;
  params: { slug: string };
}) {
  const { q, introtest } = await searchParams;
  const session = await getServerSession(authOptions);

  const [{ lessonConfigData, exerciseControls }, testArticle] =
    await Promise.all([
      getLessonExerciseData({
        lessonExerciseId: q ?? "",
        slug: params.slug,
        user: session?.user,
      }),
      getTestArticle({ user: session?.user }),
    ]);

  if (lessonConfigData?.isDone) {
    redirect("/ogrenci/dersler");
  }

  return (
    <LessonTestClient
      session={session}
      pathname={params.slug}
      introTest={introtest}
      testArticle={testArticle}
      lessonConfigData={{ ...lessonConfigData, pathname: params.slug, session }}
      exerciseControls={exerciseControls}
    />
  );
}
