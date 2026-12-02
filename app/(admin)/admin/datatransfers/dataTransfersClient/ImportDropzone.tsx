"use client";

import { DragEvent, useState } from "react";
import { MdClose, MdCloudUpload, MdInsertDriveFile } from "react-icons/md";
import { isExcelFile } from "./excel";

type Props = {
  file: File | null;
  onFile: (file: File) => void;
  onClear: () => void;
  /** Called when a dropped or picked file isn't .xlsx/.xls. */
  onInvalid: (message: string) => void;
  disabled?: boolean;
};

const INVALID = "Lütfen .xlsx veya .xls uzantılı bir Excel dosyası seçin.";

/**
 * Excel picker: drag and drop or click (the hidden input stays focusable, so
 * Tab + Enter/Space opens the file dialog). Once a file is picked it shows
 * the file with a remove button instead.
 */
export default function ImportDropzone({
  file,
  onFile,
  onClear,
  onInvalid,
  disabled,
}: Props) {
  const [dragActive, setDragActive] = useState(false);

  const accept = (picked?: File) => {
    if (!picked) return;
    if (isExcelFile(picked)) onFile(picked);
    else onInvalid(INVALID);
  };

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e: DragEvent) => {
    handleDrag(e);
    setDragActive(false);
    if (!disabled) accept(e.dataTransfer.files?.[0]);
  };

  if (file) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3">
        <MdInsertDriveFile
          className="h-8 w-8 shrink-0 text-green-600"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <p className="break-all text-sm font-semibold text-gray-800">
            {file.name}
          </p>
          <p className="text-xs text-gray-500">
            {(file.size / 1024).toLocaleString("tr-TR", {
              maximumFractionDigits: 1,
            })}{" "}
            KB
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          disabled={disabled}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-white hover:text-brand-primary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 disabled:opacity-50"
        >
          <MdClose className="h-5 w-5" aria-hidden="true" />
          <span className="sr-only">Dosyayı kaldır: {file.name}</span>
        </button>
      </div>
    );
  }

  return (
    <label
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-8 text-center transition focus-within:ring-2 focus-within:ring-brand-primary-50 focus-within:ring-offset-2 ${
        dragActive
          ? "border-brand-primary-50 bg-brand-tertiary-50"
          : "border-brand-tertiary-100 bg-brand-tertiary-10 hover:border-brand-primary-50 hover:bg-white"
      } ${disabled ? "pointer-events-none opacity-60" : ""}`}
    >
      <input
        type="file"
        accept=".xlsx,.xls"
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          accept(e.target.files?.[0]);
          // Let the same file be picked again after it's removed.
          e.target.value = "";
        }}
      />
      <MdCloudUpload
        className="mb-1 h-10 w-10 text-brand-primary-50"
        aria-hidden="true"
      />
      <span className="text-sm font-semibold text-brand-primary-200">
        Dosyayı sürükleyip bırakın
      </span>
      <span className="text-xs text-gray-500">
        veya tıklayarak seçin (.xlsx, .xls)
      </span>
    </label>
  );
}
