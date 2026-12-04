"use client";

import { useEffect, useRef, useState } from "react";

import { MdMusicNote } from "react-icons/md";
import Icon from "../icons/Icon";

type AudioTrack = {
  src: string;
  title?: string;
};

export default function AudioPlayer({
  playlists,
}: {
  playlists: AudioTrack[];
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentSrc = playlists[currentIndex];

  useEffect(() => {
    if (!currentSrc) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(currentSrc.src);
      audioRef.current.onended = () => setIsPlaying(false);
    } else {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.src = currentSrc.src;
      if (isPlaying) {
        audioRef.current.play();
      }
    }

    return () => {
      if (audioRef.current) audioRef.current.pause();
    };
  }, [currentSrc]);

  // Hooks must run on every render, so the empty-playlist exit comes after them.
  if (!playlists || playlists.length === 0) return null;

  const playSound = () => {
    if (!audioRef.current) return;
    audioRef.current.play();
    setIsPlaying(true);
  };

  const stopSound = () => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    setIsPlaying(false);
  };

  const handleSrc = (type: "prev" | "next") => {
    let newIndex = currentIndex;
    if (type === "prev")
      newIndex = currentIndex > 0 ? currentIndex - 1 : playlists.length - 1;
    else newIndex = currentIndex < playlists.length - 1 ? currentIndex + 1 : 0;

    setCurrentIndex(newIndex);
  };

  return (
    <div className="fixed bottom-5 -right-[150px] z-50 flex items-center transition-all hover:right-0 focus-within:right-0">
      <div className="flex h-9 w-9 items-center justify-center rounded-l-xl border-2 border-white bg-brand-primary-200 shadow-xl">
        <MdMusicNote
          aria-hidden="true"
          className={`w-5 h-5 text-brand-secondary-50 ${
            isPlaying ? "animate-pulse" : ""
          }`}
        />
      </div>
      <div
        className="flex h-9 overflow-hidden rounded-xl border-2 border-brand-tertiary-100 bg-white shadow-xl"
      >
        {/* Prev */}
        <button
          onClick={() => handleSrc("prev")}
          className="flex h-full items-center justify-center bg-brand-tertiary-10 px-3 text-brand-primary-200 transition hover:bg-brand-tertiary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary-50"
          title="Önceki"
          aria-label="Önceki parça"
        >
          <Icon name="prev" className="w-6 h-5" />
        </button>

        {/* Play / Pause */}
        <button
          onClick={isPlaying ? stopSound : playSound}
          className="flex items-center justify-center border-x border-brand-tertiary-100 bg-brand-tertiary-10 px-3 text-brand-primary-100 transition hover:bg-brand-tertiary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary-50"
          title={isPlaying ? "Durdur" : "Çal"}
          aria-label={isPlaying ? "Müziği durdur" : "Müziği çal"}
        >
          {isPlaying ? (
            <Icon name="stop" className="w-6 h-6" />
          ) : (
            <Icon name="play" className="w-6 h-6" />
          )}
        </button>

        {/* Next */}
        <button
          onClick={() => handleSrc("next")}
          className="flex items-center justify-center bg-brand-tertiary-10 px-3 text-brand-primary-200 transition hover:bg-brand-tertiary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary-50"
          title="Sonraki"
          aria-label="Sonraki parça"
        >
          <Icon name="next" className="w-6 h-5" />
        </button>
      </div>
    </div>
  );
}
