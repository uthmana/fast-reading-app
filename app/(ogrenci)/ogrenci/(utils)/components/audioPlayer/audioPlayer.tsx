"use client";

import { memo, useEffect, useId, useRef, useState } from "react";
import {
  MdClose,
  MdMusicNote,
  MdVolumeOff,
  MdVolumeUp,
} from "react-icons/md";

import Icon from "../icons/Icon";
import ProgressBar from "./progressBar";
import { useAudioPlaylist } from "../../hooks/useAudioPlaylist";
import type { AudioTrack } from "../../constants/constants";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-1";

function Equalizer() {
  return (
    <span aria-hidden="true" className="flex h-4 items-end gap-[3px]">
      {[0, 0.25, 0.5].map((delay) => (
        <span
          key={delay}
          className="h-full w-[3px] origin-bottom animate-equalizer rounded-sm bg-brand-secondary-300"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
    </span>
  );
}

function AudioPlayer({ playlists }: { playlists: AudioTrack[] }) {
  const player = useAudioPlaylist(playlists);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Close on Escape and on a click outside; the music keeps playing.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  if (!playlists.length || !player.track) return null;

  const {
    audio,
    track,
    index,
    count,
    isPlaying,
    isLoading,
    volume,
    muted,
  } = player;
  const silent = muted || volume === 0;

  return (
    <div
      ref={containerRef}
      className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 pb-[env(safe-area-inset-bottom)]"
    >
      <p className="sr-only" aria-live="polite">
        {isPlaying ? `Çalıyor: ${track.title}` : ""}
      </p>

      {open && (
        <section
          id={panelId}
          aria-label="Müzik çalar"
          className="w-[min(18rem,calc(100vw-2.5rem))] rounded-xl border border-brand-tertiary-100 bg-white p-4 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-oswald text-base text-brand-primary-200">
                Arka Plan Müziği
              </h2>
              <p className="truncate text-sm text-gray-600" title={track.title}>
                {track.title}
                <span className="ml-1 text-xs text-gray-400">
                  ({index + 1} / {count})
                </span>
              </p>
              {track.artist && (
                <p className="truncate text-xs text-gray-500" title={track.artist}>
                  {track.artist}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                toggleRef.current?.focus();
              }}
              aria-label="Müzik çaları kapat"
              className={`rounded-md p-1 text-gray-500 transition hover:bg-brand-tertiary-10 hover:text-brand-primary-200 ${focusRing}`}
            >
              <MdClose aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-3">
            <ProgressBar key={index} audio={audio} />
          </div>

          <div className="mt-2 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={player.prev}
              aria-label="Önceki parça"
              title="Önceki"
              className={`flex h-9 w-9 items-center justify-center rounded-full text-brand-primary-200 transition hover:bg-brand-tertiary-10 ${focusRing}`}
            >
              <Icon name="prev" className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={player.toggle}
              aria-label={isPlaying ? "Müziği duraklat" : "Müziği çal"}
              title={isPlaying ? "Duraklat" : "Çal"}
              className={`flex h-12 w-12 items-center justify-center rounded-full bg-brand-secondary-300 text-white shadow-md transition hover:bg-brand-secondary-200 ${focusRing}`}
            >
              {isLoading ? (
                <span
                  aria-hidden="true"
                  className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
              ) : (
                <Icon name={isPlaying ? "pause" : "play"} className="h-6 w-6" />
              )}
            </button>
            <button
              type="button"
              onClick={player.next}
              aria-label="Sonraki parça"
              title="Sonraki"
              className={`flex h-9 w-9 items-center justify-center rounded-full text-brand-primary-200 transition hover:bg-brand-tertiary-10 ${focusRing}`}
            >
              <Icon name="next" className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={player.toggleMute}
              aria-label={silent ? "Sesi aç" : "Sesi kapat"}
              aria-pressed={muted}
              className={`rounded-md p-1 text-brand-primary-200 transition hover:bg-brand-tertiary-10 ${focusRing}`}
            >
              {silent ? (
                <MdVolumeOff aria-hidden="true" className="h-5 w-5" />
              ) : (
                <MdVolumeUp aria-hidden="true" className="h-5 w-5" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => player.setVolume(Number(e.target.value))}
              aria-label="Ses düzeyi"
              aria-valuetext={`%${Math.round((muted ? 0 : volume) * 100)}`}
              className={`h-1.5 w-full cursor-pointer accent-brand-primary-100 ${focusRing}`}
            />
          </div>

          {count > 1 && (
            <ul className="mt-3 flex max-h-52 flex-col gap-1 overflow-y-auto border-t border-brand-tertiary-50 pt-3">
              {playlists.map((t, i) => {
                const current = i === index;
                return (
                  <li key={t.src}>
                    <button
                      type="button"
                      onClick={() => player.select(i)}
                      aria-current={current ? "true" : undefined}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition ${focusRing} ${
                        current
                          ? "bg-brand-tertiary-10 font-semibold text-brand-primary-200"
                          : "text-gray-600 hover:bg-brand-tertiary-10"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate">{t.title}</span>
                        {t.artist && (
                          <span className="block truncate text-xs font-normal text-gray-500">
                            {t.artist}
                          </span>
                        )}
                      </span>
                      {current && isPlaying && <Equalizer />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={
          isPlaying
            ? `Müzik çalar, çalıyor: ${track.title}`
            : "Müzik çaları aç"
        }
        title="Arka plan müziği"
        className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-brand-primary-200 shadow-xl transition hover:bg-brand-primary-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary-300 focus-visible:ring-offset-2"
      >
        {isPlaying ? (
          <Equalizer />
        ) : (
          <MdMusicNote
            aria-hidden="true"
            className="h-5 w-5 text-brand-secondary-50"
          />
        )}
      </button>
    </div>
  );
}

// playlists is a module constant, so route changes in the layout don't
// re-render the player.
export default memo(AudioPlayer);
