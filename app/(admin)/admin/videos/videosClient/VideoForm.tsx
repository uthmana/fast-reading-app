"use client";

import { useState, useTransition } from "react";
import { MdErrorOutline, MdOndemandVideo } from "react-icons/md";
import FieldShell, {
  describedBy,
} from "../../(utils)/components/formBuilder/formInputs/fieldShell";
import { controlClass } from "../../(utils)/components/formBuilder/formInputs/styles";
import Icon from "../../(utils)/components/icons/Icon";
import {
  parseYoutubeId,
  VIDEO_DESCRIPTION_MAX,
  youtubeThumbnail,
} from "../../(utils)/helpers/youtube";
import { updateMenuVideo } from "./actions";
import type { VideoItem } from "./VideosClient";

type Props = {
  item: VideoItem;
  onSaved: (item: VideoItem) => void;
  onCancel: () => void;
};

const button =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

export default function VideoForm({ item, onSaved, onCancel }: Props) {
  const [videoInput, setVideoInput] = useState(item.youtubeId ?? "");
  const [description, setDescription] = useState(item.description ?? "");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const parsedId = parseYoutubeId(videoInput);
  const invalidVideo = parsedId === null;
  const unchanged =
    parsedId === (item.youtubeId ?? "") &&
    description.trim() === (item.description ?? "").trim();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalidVideo || unchanged || isPending) return;
    setError("");

    startTransition(async () => {
      const result = await updateMenuVideo({
        id: item.id,
        youtubeId: videoInput,
        description,
      });
      if (!result.success) {
        setError(result.message);
        return;
      }
      onSaved({
        ...item,
        youtubeId: result.youtubeId,
        description: result.description,
      });
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 px-6 sm:px-8">
      {/* Preview */}
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-brand-tertiary-100 bg-brand-tertiary-10">
        {parsedId ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={parsedId}
            src={youtubeThumbnail(parsedId)}
            alt={`${item.name} videosunun önizlemesi`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-500">
            <MdOndemandVideo className="h-10 w-10 text-brand-primary-50" aria-hidden="true" />
            <span className="text-sm">
              {invalidVideo ? "Önizleme yok" : "Video eklenmedi"}
            </span>
          </div>
        )}
      </div>

      <FieldShell
        inputKey="youtubeId"
        label="YouTube bağlantısı veya video ID"
        error={
          invalidVideo
            ? "Geçerli bir YouTube bağlantısı veya 11 karakterlik video ID girin."
            : undefined
        }
        hint={
          invalidVideo
            ? undefined
            : "Bağlantıyı yapıştırabilirsiniz. Boş bırakırsanız video kaldırılır."
        }
      >
        <div className="flex gap-2">
          <input
            id="youtubeId"
            name="youtubeId"
            type="text"
            autoComplete="off"
            value={videoInput}
            onChange={(e) => setVideoInput(e.target.value)}
            placeholder="https://youtu.be/xiTK523Ot5U"
            disabled={isPending}
            className={`${controlClass(invalidVideo)} h-10`}
            aria-invalid={invalidVideo || undefined}
            aria-describedby={describedBy("youtubeId", invalidVideo, !invalidVideo)}
          />
          {videoInput ? (
            <button
              type="button"
              onClick={() => setVideoInput("")}
              disabled={isPending}
              className={`${button} shrink-0 border border-red-200 bg-red-50 px-3 text-red-600 hover:bg-red-600 hover:text-white`}
            >
              Kaldır
            </button>
          ) : null}
        </div>
      </FieldShell>

      <FieldShell
        inputKey="description"
        label="Açıklama"
        hint={`${description.length}/${VIDEO_DESCRIPTION_MAX}`}
        hintAlign="right"
      >
        <textarea
          id="description"
          name="description"
          rows={5}
          maxLength={VIDEO_DESCRIPTION_MAX}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Öğrencilerin bölümün başında göreceği kısa açıklama..."
          disabled={isPending}
          className={`${controlClass()} resize-y py-2`}
          aria-describedby={describedBy("description", false, true)}
        />
      </FieldShell>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          <MdErrorOutline className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      ) : null}

      <div className="sticky bottom-0 -mb-5 flex flex-col-reverse gap-2 border-t border-brand-tertiary-50 bg-white py-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className={`${button} border border-brand-tertiary-100 bg-white text-brand-primary-200 hover:bg-brand-tertiary-10`}
        >
          İptal
        </button>
        <button
          type="submit"
          disabled={invalidVideo || unchanged || isPending}
          className={`${button} bg-brand-secondary-300 text-white shadow-sm hover:bg-brand-secondary-200 sm:min-w-32`}
        >
          {isPending ? (
            <>
              <span aria-hidden="true">
                <Icon name="loading" className="h-5 w-5" />
              </span>
              Kaydediliyor
            </>
          ) : (
            "Kaydet"
          )}
        </button>
      </div>
    </form>
  );
}
