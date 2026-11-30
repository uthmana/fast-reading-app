"use client";

import { useState } from "react";
import YouTubeEmbed from "@/app/(ogrenci)/ogrenci/(utils)/components/youtubeEmbed/youbuteEmbed";

type Props = {
  videoId: string;
  title: string;
  className?: string;
};

/**
 * Shows the video thumbnail and only loads the YouTube iframe after the
 * visitor clicks play, so no third-party player loads on first paint.
 */
export default function VideoFacade({ videoId, title, className = "" }: Props) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <YouTubeEmbed
        videoId={videoId}
        title={title}
        autoplay
        controls
        rel={0}
        modestBranding
        aspectRatio={16 / 9}
        className={className}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Videoyu oynat: ${title}`}
      className={`group relative block aspect-video w-full overflow-hidden bg-brand-primary-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-secondary-150 ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-[1.02] group-hover:opacity-100"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-secondary-150 shadow-lg transition group-hover:scale-110">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-1 h-7 w-7 text-brand-primary-200" fill="currentColor">
          <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.79-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
        </svg>
      </span>
    </button>
  );
}
