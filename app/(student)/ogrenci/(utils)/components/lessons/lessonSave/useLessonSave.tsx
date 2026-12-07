"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { MdLogin, MdRefresh } from "react-icons/md";
import Popup from "@/app/(student)/ogrenci/(utils)/components/popup/popup";
import { fetchData } from "@/app/(student)/ogrenci/(utils)/lib/fetchData/fetchData";
import { useAudioSound } from "@/app/(student)/ogrenci/(utils)/hooks/useAudioSound";

const primaryBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-secondary-300 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-secondary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2 disabled:opacity-60";
const secondaryBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-brand-tertiary-100 bg-white px-5 py-2.5 text-sm font-semibold text-brand-primary-100 transition hover:bg-brand-tertiary-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2";

const GENERIC =
  "İlerlemeniz kaydedilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.";

type SaveError = { text: string; signedOut: boolean };

/** Status and the API's `error` from a fetchData failure ("Request failed: 400 - {...}"). */
function describe(error: unknown): SaveError {
  const message = error instanceof Error ? error.message : "";
  const status = Number(message.match(/Request failed: (\d+)/)?.[1]);
  if (status === 401) {
    return {
      text: "Oturumunuz sona erdi. İlerlemenizi kaydetmek için tekrar giriş yapın.",
      signedOut: true,
    };
  }
  let apiError = "";
  try {
    apiError =
      JSON.parse(message.split(" - ").slice(1).join(" - "))?.error ?? "";
  } catch {}
  return {
    text: status === 400 && apiError ? apiError : GENERIC,
    signedOut: false,
  };
}

/**
 * Marks the student's lesson exercise done (PUT /api/lessonExercises). When
 * that fails the student is told, with a retry, instead of finding the next
 * lesson still locked later. Render `saveErrorPopup` in the page.
 * `enabled` is false for free exercises and staff previews: nothing is saved.
 * When the save finishes the whole lesson (the server says `lessonCompleted`),
 * the clap sound plays.
 */
export function useLessonSave({
  id,
  lessonId,
  enabled,
}: {
  id?: string | number;
  lessonId?: string | number;
  enabled: boolean;
}) {
  const [error, setError] = useState<SaveError | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { playSound } = useAudioSound("/audios/LevelUp.mp3");

  const save = useCallback(async () => {
    if (!enabled) return;
    setIsSaving(true);
    try {
      const res = await fetchData({
        apiPath: "/api/lessonExercises",
        method: "PUT",
        payload: { id: Number(id), lessonId: Number(lessonId) },
      });
      setError(null);
      if (res?.lessonCompleted) playSound();
    } catch (e) {
      console.error(e);
      setError(describe(e));
    } finally {
      setIsSaving(false);
    }
  }, [enabled, id, lessonId, playSound]);

  const saveErrorPopup = (
    <Popup
      title="İlerleme kaydedilemedi"
      size="sm"
      show={!!error}
      onClose={() => setError(null)}
    >
      <div
        role="alert"
        className="space-y-5 text-sm leading-relaxed text-gray-700"
      >
        <p>{error?.text}</p>
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            className={secondaryBtn}
            onClick={() => setError(null)}
          >
            Kapat
          </button>
          {error?.signedOut ? (
            <Link href="/ogrenci-giris" className={primaryBtn}>
              <MdLogin className="h-5 w-5" aria-hidden="true" />
              Giriş yap
            </Link>
          ) : (
            <button
              type="button"
              className={primaryBtn}
              onClick={save}
              disabled={isSaving}
            >
              <MdRefresh className="h-5 w-5" aria-hidden="true" />
              {isSaving ? "Kaydediliyor…" : "Tekrar dene"}
            </button>
          )}
        </div>
      </div>
    </Popup>
  );

  return { save, saveErrorPopup };
}
