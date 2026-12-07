"use client";

import { useMemo, useState } from "react";
import { MdAdd, MdEdit, MdOndemandVideo, MdSearch } from "react-icons/md";
import VideoFacade from "@/app/(student)/ogrenci/(utils)/components/youtubeEmbed/videoFacade";
import { AuthDataTypes } from "../../(utils)/lib/dataModel";
import Icon from "../../(utils)/components/icons/Icon";
import Popup from "../../(utils)/components/popup/popup";
import VideoForm from "./VideoForm";

export type VideoItem = {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  youtubeId: string | null;
};

type Props = {
  videoItems: VideoItem[];
  authData: AuthDataTypes;
};

type Filter = "all" | "with" | "without";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Tümü" },
  { value: "with", label: "Videolu" },
  { value: "without", label: "Videosuz" },
];

const hasVideo = (item: VideoItem) => Boolean(item.youtubeId);

const actionButton =
  "inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2";

export default function VideosClient({ videoItems, authData }: Props) {
  const [items, setItems] = useState(videoItems);
  const [editingItem, setEditingItem] = useState<VideoItem | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const { canEdit } = authData;

  const withVideoCount = items.filter(hasVideo).length;

  const visibleItems = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    return items.filter((item) => {
      if (filter === "with" && !hasVideo(item)) return false;
      if (filter === "without" && hasVideo(item)) return false;
      if (!q) return true;
      return (
        item.name.toLocaleLowerCase("tr-TR").includes(q) ||
        (item.description ?? "").toLocaleLowerCase("tr-TR").includes(q)
      );
    });
  }, [items, query, filter]);

  const handleSaved = (saved: VideoItem) => {
    setItems((prev) => prev.map((i) => (i.id === saved.id ? saved : i)));
    setEditingItem(null);
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-tertiary-100 bg-white px-4 py-3 shadow-sm">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
          <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-brand-tertiary-100 bg-brand-tertiary-10 px-3 transition focus-within:border-brand-primary-50 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-tertiary-50 sm:w-80">
            <MdSearch className="h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
            <span className="sr-only">Bölüm ara</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Bölüm ara..."
              className="h-full w-full min-w-0 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none"
            />
          </label>
          <span className="whitespace-nowrap rounded-full bg-brand-tertiary-50 px-2.5 py-1 text-xs font-semibold text-brand-primary-100">
            {withVideoCount} / {items.length} bölümde video var
          </span>
        </div>

        <div
          role="group"
          aria-label="Video durumuna göre filtrele"
          className="flex rounded-lg border border-brand-tertiary-100 bg-brand-tertiary-10 p-1"
        >
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={filter === f.value}
              className={`rounded-md px-3 py-1.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 ${
                filter === f.value
                  ? "bg-white text-brand-primary-200 shadow-sm"
                  : "text-gray-500 hover:text-brand-primary-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {visibleItems.length ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleItems.map((item) => (
            <li
              key={item.id}
              className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-brand-tertiary-100 bg-white shadow-sm"
            >
              {item.youtubeId ? (
                <VideoFacade
                  key={item.youtubeId}
                  videoId={item.youtubeId}
                  title={item.name}
                />
              ) : (
                <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-brand-tertiary-10 text-gray-500">
                  <MdOndemandVideo
                    className="h-10 w-10 text-brand-primary-50"
                    aria-hidden="true"
                  />
                  <span className="text-sm">Video eklenmedi</span>
                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() => setEditingItem(item)}
                      className={`${actionButton} bg-brand-secondary-300 text-white shadow-sm hover:bg-brand-secondary-200`}
                    >
                      <MdAdd className="h-5 w-5" aria-hidden="true" />
                      Video ekle
                    </button>
                  ) : null}
                </div>
              )}

              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-tertiary-50 text-brand-primary-150"
                  >
                    <Icon name={(item.icon ?? "menu") as "menu"} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="break-words font-oswald text-lg leading-tight text-brand-primary-200">
                      {item.name}
                    </h2>
                    <span
                      className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                        hasVideo(item)
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {hasVideo(item) ? "Videolu" : "Videosuz"}
                    </span>
                  </div>
                </div>

                {item.description ? (
                  <p
                    title={item.description}
                    className="line-clamp-3 break-words text-sm text-gray-600"
                  >
                    {item.description}
                  </p>
                ) : (
                  <p className="text-sm italic text-gray-400">Açıklama yok</p>
                )}

                {canEdit ? (
                  <div className="mt-auto flex justify-end border-t border-brand-tertiary-50 pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingItem(item)}
                      className={`${actionButton} border border-brand-tertiary-100 bg-white text-brand-primary-200 hover:bg-brand-tertiary-10`}
                    >
                      <MdEdit className="h-4 w-4" aria-hidden="true" />
                      Düzenle
                      <span className="sr-only">: {item.name}</span>
                    </button>
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-brand-tertiary-100 bg-white px-4 py-16 text-center shadow-sm">
          <MdOndemandVideo
            className="h-10 w-10 text-brand-primary-50"
            aria-hidden="true"
          />
          <p className="text-sm text-gray-500">
            {items.length
              ? "Aramanızla eşleşen bölüm bulunamadı."
              : "Henüz aktif bir menü bölümü yok."}
          </p>
        </div>
      )}

      <Popup
        show={Boolean(editingItem)}
        title={editingItem?.youtubeId ? "Videoyu Düzenle" : "Video Ekle"}
        subtitle={editingItem?.name}
        onClose={() => setEditingItem(null)}
        size="md"
      >
        {editingItem ? (
          <VideoForm
            item={editingItem}
            onSaved={handleSaved}
            onCancel={() => setEditingItem(null)}
          />
        ) : null}
      </Popup>
    </div>
  );
}
