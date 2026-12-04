/*
 * The exercise page shared by every category's [slug] route (göz, beyin,
 * kelime, metin): loads the lesson settings for ?q=<lessonExerciseId> and
 * renders the exercise board. The category pages re-export these.
 */
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/(auth)/api/auth/authOptions";
import { getLessonExerciseData } from "@/app/(ogrenci)/ogrenci/(utils)/api/getLessonExerciseData";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import getMenuItems from "@/app/(ogrenci)/ogrenci/(utils)/api/getMenuItems";
import LessonExerciseClient from "@/app/(ogrenci)/ogrenci/(utils)/components/lessons/lessonExerciseClient/LessonExerciseClient";

export async function generateExerciseMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const menuItems = await getMenuItems();
  const currentMenu = menuItems.find((menu) =>
    menu.subMenu?.some((item) => item.link.endsWith(`/${slug}`)),
  );

  const currentSubMenu = currentMenu?.subMenu?.find((item) =>
    item.link.endsWith(`/${slug}`),
  );

  return {
    title: currentSubMenu
      ? `${currentSubMenu?.name} | ${currentMenu?.name}`
      : "Dersler | Etkin Hızlı Okuma",
    description: currentMenu?.description ?? "Hızlı okuma pratik platformu",
  };
}

export default async function ExerciseSlugPage({
  searchParams,
  params,
}: {
  searchParams: Promise<{ q?: string }>;
  params: { slug: string };
}) {
  const { q } = await searchParams;
  const session = await getServerSession(authOptions);

  const { lessonConfigData, exerciseControls } = await getLessonExerciseData({
    lessonExerciseId: q ?? "",
    slug: params.slug,
    user: session?.user,
  });

  if (lessonConfigData?.isDone) {
    redirect("/ogrenci/dersler");
  }

  return (
    <LessonExerciseClient
      session={session}
      pathname={params.slug}
      lessonConfigData={{ ...lessonConfigData, pathname: params.slug, session }}
      exerciseControls={exerciseControls}
    />
  );
}
