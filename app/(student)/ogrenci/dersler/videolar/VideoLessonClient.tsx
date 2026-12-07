"use client";

import InfoSideBar from "@/app/(student)/ogrenci/(utils)/components/sideBar/infoSideBar";
import { useMenu } from "@/app/(student)/ogrenci/(utils)/providers/menuProvider";
import { hasMenuVideo } from "@/app/(student)/ogrenci/(utils)/helpers/menuVideos";
import { EmptyChart } from "@/app/(student)/ogrenci/(utils)/components/card/card";
import Icon, {
  categoryIcon,
} from "@/app/(student)/ogrenci/(utils)/components/icons/Icon";

export default function VideoLessonClient({
  progressSummary,
}: {
  progressSummary: any;
}) {
  const { menuItems } = useMenu();
  const videoItems = menuItems.filter(hasMenuVideo);

  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-5 px-3 lg:flex-row">
      <InfoSideBar
        progressSummary={progressSummary}
        videoItems={videoItems}
        pathname="/ogrenci/dersler/videolar"
      />

      <section
        aria-labelledby="video-lessons-title"
        className="w-full min-w-0 flex-1"
      >
        <h2 id="video-lessons-title" className="sr-only">
          Ders Videoları
        </h2>

        {videoItems.length === 0 ? (
          <div className="h-64">
            <EmptyChart
              text="Henüz ders videosu eklenmedi."
              href="/ogrenci/dersler"
              linkText="Derslere git →"
            />
          </div>
        ) : (
          <ul className="grid gap-4 lg:grid-cols-2">
            {videoItems.map((item) => (
              <li
                key={item.link}
                className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-brand-tertiary-100 bg-white shadow-sm"
              >
                <div className="aspect-video w-full bg-brand-primary-200">
                  <iframe
                    className="h-full w-full"
                    src={`https://www.youtube.com/embed/${item.youtubeId}`}
                    title={item.name}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
                <div className="flex min-w-0 items-start gap-3 p-4 sm:p-5">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-tertiary-50 text-brand-primary-100"
                  >
                    <Icon name={categoryIcon(item.icon)} className="h-6 w-6" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="break-words font-oswald text-lg leading-tight text-brand-primary-200">
                      {item.name}
                    </h3>
                    {item.description ? (
                      <p
                        title={item.description}
                        className="mt-1 line-clamp-3 text-sm leading-relaxed text-gray-600"
                      >
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
