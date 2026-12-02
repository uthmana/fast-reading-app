"use client";

import InfoSideBar from "@/app/(ogrenci)/ogrenci/(utils)/components/sideBar/infoSideBar";
import { useMenu } from "@/app/(ogrenci)/ogrenci/(utils)/providers/menuProvider";
import { hasMenuVideo } from "@/app/(ogrenci)/ogrenci/(utils)/helpers/menuVideos";
import Icon from "../../(utils)/components/icons/Icon";

export default function VideoLessonClient({
  progressSummary,
}: {
  progressSummary: any;
}) {
  const { menuItems } = useMenu();
  const videoItems = menuItems.filter(hasMenuVideo);

  return (
    <div className="w-full mb-5 flex items-start flex-col lg:flex-row justify-start gap-5 px-3">
      <InfoSideBar
        progressSummary={progressSummary}
        videoItems={videoItems}
        pathname="/ogrenci/dersler/videolar"
      />
      <div className="flex gap-4 flex-wrap">
        {videoItems.map((item, idx) => (
          <div
            key={idx}
            className="w-full md:w-[calc(50%-12px)] group max-h-fit shadow rounded border bg-white"
          >
            <div className="w-full aspect-video">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${item.youtubeId}`}
                title={item.name}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              ></iframe>
            </div>
            <div className="px-3 flex items-start py-5  gap-2">
              <div className="flex justify-center items-center p-1 ">
                <Icon
                  name={`${item.icon as "menu"}`}
                  className="w-6 h-6 transition group-hover:scale-110"
                  fill="black"
                />
              </div>
              <div>
                <h2 className="text-xl font-semibold">{item.name}</h2>
                <p
                  title={item.description ?? ""}
                  className="text-gray-600 text-sm line-clamp-3"
                >
                  {item.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
