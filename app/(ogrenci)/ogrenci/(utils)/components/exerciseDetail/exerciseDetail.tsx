"use client";

import Link from "next/link";
import { MdInfoOutline, MdPlayCircle } from "react-icons/md";
import { useMenu } from "@/app/(ogrenci)/ogrenci/(utils)/providers/menuProvider";
import YouTubeEmbed from "@/app/(ogrenci)/ogrenci/(utils)/components/youtubeEmbed/youbuteEmbed";
import Icon, {
  categoryIcon,
} from "@/app/(ogrenci)/ogrenci/(utils)/components/icons/Icon";
import ExerciseCard from "./exerciseCard";

export default function ExerciseDetail({ pathName }: { pathName?: string }) {
  const { menuItems } = useMenu();
  const menuItem = pathName
    ? menuItems?.find((item) => item.link === pathName)
    : menuItems?.[0];

  if (!menuItem) {
    return (
      <div className="mx-3 mb-5 flex flex-col items-center gap-3 rounded-xl border border-brand-tertiary-100 bg-white px-5 py-10 text-center shadow-sm lg:mx-5">
        <p className="font-semibold text-brand-primary-200">
          Bu kategori bulunamadı.
        </p>
        <Link
          href="/ogrenci"
          className="text-sm font-semibold text-brand-primary-100 underline-offset-2 hover:underline"
        >
          Ana sayfaya dön
        </Link>
      </div>
    );
  }

  // The first sub menu entry is this overview page itself.
  const exercises = menuItem.subMenu.filter(
    (item) => item.link !== menuItem.link,
  );
  const startLink = exercises[0]?.link;

  return (
    <div className="mb-5 flex flex-col gap-5 px-3 lg:px-5">
      {/* Hero */}
      <section
        aria-labelledby="exercise-category-title"
        className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 p-5 text-white shadow-sm sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-primary-50/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/4 h-48 w-48 rounded-full bg-brand-secondary-300/20 blur-3xl"
        />

        <div className="relative grid gap-6 lg:grid-cols-2 lg:items-center">
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20"
              >
                <Icon name={categoryIcon(menuItem.icon)} className="h-7 w-7" />
              </span>
              <h2
                id="exercise-category-title"
                className="min-w-0 break-words font-oswald text-2xl font-semibold leading-tight sm:text-3xl"
              >
                {menuItem.name}
              </h2>
            </div>

            {menuItem.description && (
              <p className="text-sm leading-relaxed text-white/80 sm:text-base">
                {menuItem.description}
              </p>
            )}

            <ul className="flex flex-wrap gap-2 text-xs font-semibold">
              <li className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/20">
                {exercises.length} egzersiz
              </li>
              <li className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/20">
                Seviye 1 → 5
              </li>
            </ul>

            {startLink && (
              <Link
                href={startLink}
                className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-brand-secondary-300 px-5 py-3 font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-brand-secondary-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <MdPlayCircle className="h-6 w-6" aria-hidden="true" />
                Hemen Başla
              </Link>
            )}
          </div>

          {menuItem.youtubeId && (
            <YouTubeEmbed
              videoId={menuItem.youtubeId}
              title={`${menuItem.name} tanıtım videosu`}
              className="rounded-xl shadow-xl shadow-black/30 ring-1 ring-white/20"
            />
          )}
        </div>
      </section>

      {/* Exercise list */}
      <section
        aria-labelledby="exercise-list-title"
        className="flex flex-col gap-3"
      >
        <h2
          id="exercise-list-title"
          className="font-oswald text-xl font-semibold text-brand-primary-200"
        >
          Egzersizler
        </h2>

        {exercises.length > 0 ? (
          <ol className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {exercises.map((exercise, idx) => (
              <li key={exercise.id} className="min-w-0">
                <ExerciseCard
                  index={idx + 1}
                  title={exercise.name}
                  href={exercise.link}
                />
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-xl border border-dashed border-brand-tertiary-100 bg-brand-tertiary-10 px-4 py-6 text-center text-sm text-gray-600">
            Bu kategoride henüz egzersiz yok.
          </p>
        )}

        {exercises.length > 0 && (
          <p className="flex items-start gap-2 rounded-xl bg-brand-tertiary-50 px-4 py-3 text-sm text-brand-primary-150">
            <MdInfoOutline
              className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary-100"
              aria-hidden="true"
            />
            En iyi sonuç için her egzersizi 1. seviyeden 5. seviyeye kadar
            kademe kademe uygulayın.
          </p>
        )}
      </section>
    </div>
  );
}
