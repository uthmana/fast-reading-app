"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AudioTrack } from "@/app/(student)/ogrenci/(utils)/constants/constants";

const STORAGE_KEY = "ogrenci-music";
// "Previous" restarts the current track when it has played longer than this.
const RESTART_THRESHOLD_SEC = 3;

type Stored = { volume?: number; muted?: boolean; index?: number };

const readStored = (): Stored => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") as Stored;
  } catch {
    return {};
  }
};

/**
 * One background-music element for the student portal.
 *
 * The element is created on the first play (with preload "none"), so nothing
 * downloads until the student asks for music. When a track ends the next one
 * starts, wrapping to the first after the last. The playback position is not
 * kept in state; components that show it listen on `audio` themselves.
 */
export function useAudioPlaylist(tracks: AudioTrack[]) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Also kept in state so components that listen to the element (progress
  // bar) subscribe once it exists.
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  const indexRef = useRef(0);
  const [index, setIndexState] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolumeState] = useState(0.6);
  const [muted, setMutedState] = useState(false);

  const count = tracks.length;
  const track = tracks[index];

  // Restore settings after mount (localStorage is not available on the server).
  useEffect(() => {
    const stored = readStored();
    if (typeof stored.volume === "number")
      setVolumeState(Math.min(1, Math.max(0, stored.volume)));
    if (typeof stored.muted === "boolean") setMutedState(stored.muted);
    if (
      typeof stored.index === "number" &&
      stored.index >= 0 &&
      stored.index < count
    ) {
      indexRef.current = stored.index;
      setIndexState(stored.index);
    }
  }, [count]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ volume, muted, index } satisfies Stored),
      );
    } catch {
      // Storage full or disabled: settings just aren't remembered.
    }
  }, [volume, muted, index]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = volume;
    audioRef.current.muted = muted;
  }, [volume, muted]);

  const startPlayback = useCallback((audio: HTMLAudioElement) => {
    // isPlaying follows the element's events; a rejected play() (autoplay
    // policy, missing file) just leaves the player paused.
    audio.play().catch(() => {
      setIsLoading(false);
    });
  }, []);

  const loadTrack = useCallback(
    (newIndex: number, autoplay: boolean) => {
      if (!count) return;
      const next = ((newIndex % count) + count) % count;
      indexRef.current = next;
      setIndexState(next);
      const audio = audioRef.current;
      if (!audio) return; // Not created yet: the first play() loads it.
      audio.src = tracks[next].src;
      if (autoplay) startPlayback(audio);
    },
    [count, tracks, startPlayback],
  );

  // Created lazily so a page load never starts a download.
  const ensureAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current;
    const audio = new Audio();
    audio.preload = "none";
    audio.volume = volume;
    audio.muted = muted;
    audio.src = tracks[indexRef.current].src;

    audio.addEventListener("playing", () => {
      setIsPlaying(true);
      setIsLoading(false);
    });
    audio.addEventListener("pause", () => setIsPlaying(false));
    audio.addEventListener("waiting", () => setIsLoading(true));
    audio.addEventListener("canplay", () => setIsLoading(false));
    audio.addEventListener("error", () => {
      setIsLoading(false);
      setIsPlaying(false);
    });
    audio.addEventListener("ended", () => {
      // Continue with the next track instead of stopping.
      loadTrack(indexRef.current + 1, true);
    });

    audioRef.current = audio;
    setAudio(audio);
    return audio;
  }, [loadTrack, muted, tracks, volume]);

  const play = useCallback(() => {
    if (!count) return;
    const audio = ensureAudio();
    setIsLoading(true);
    startPlayback(audio);
  }, [count, ensureAudio, startPlayback]);

  const pause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) pause();
    else play();
  }, [pause, play]);

  const next = useCallback(() => {
    const audio = audioRef.current;
    loadTrack(indexRef.current + 1, !!audio && !audio.paused);
  }, [loadTrack]);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > RESTART_THRESHOLD_SEC) {
      audio.currentTime = 0;
      return;
    }
    loadTrack(indexRef.current - 1, !!audio && !audio.paused);
  }, [loadTrack]);

  // Picking a track from the list always plays it.
  const select = useCallback(
    (i: number) => {
      if (i === indexRef.current && audioRef.current) {
        if (audioRef.current.paused) play();
        return;
      }
      if (!audioRef.current) {
        indexRef.current = i;
        setIndexState(i);
        play();
        return;
      }
      loadTrack(i, true);
    },
    [loadTrack, play],
  );

  const setVolume = useCallback((v: number) => {
    setVolumeState(Math.min(1, Math.max(0, v)));
    if (v > 0) setMutedState(false);
  }, []);

  const toggleMute = useCallback(() => setMutedState((m) => !m), []);

  // Media keys, lock screen and the OS media overlay.
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator))
      return;
    const session = navigator.mediaSession;
    if (track) {
      session.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist ?? "Arka Plan Müziği",
      });
    }
    const handlers: [MediaSessionAction, () => void][] = [
      ["play", play],
      ["pause", pause],
      ["nexttrack", next],
      ["previoustrack", prev],
    ];
    for (const [action, handler] of handlers) {
      try {
        session.setActionHandler(action, handler);
      } catch {
        // Action not supported by this browser.
      }
    }
    return () => {
      for (const [action] of handlers) {
        try {
          session.setActionHandler(action, null);
        } catch {
          // Ignore.
        }
      }
    };
  }, [track, play, pause, next, prev]);

  useEffect(() => {
    if (typeof navigator !== "undefined" && "mediaSession" in navigator)
      navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
  }, [isPlaying]);

  // Leaving the portal (sign out) stops the music and releases the connection.
  useEffect(() => {
    return () => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
    };
  }, []);

  return {
    audio,
    track,
    index,
    count,
    isPlaying,
    isLoading,
    volume,
    muted,
    toggle,
    next,
    prev,
    select,
    setVolume,
    toggleMute,
  };
}
