"use client";

import React, { ReactNode, useEffect, useId, useRef } from "react";
import { MdClose } from "react-icons/md";
import { usePopup } from "@/app/(ogrenci)/ogrenci/(utils)/providers/popupProvider";

const SIZES = {
  sm: "max-w-md",
  md: "max-w-[600px]",
  lg: "max-w-[800px]",
};

type PopupProps = {
  onClose?: () => void;
  children?: ReactNode;
  show?: boolean;
  title?: string;
  /** Small text under the title. */
  subtitle?: string;
  showCloseIcon?: boolean;
  size?: keyof typeof SIZES;
};

/**
 * Student modal built on the native `<dialog>` (same approach as the admin
 * Popup): `showModal()` puts it in the browser's top layer above the header,
 * keeps focus inside and handles Escape, so it needs no z-index.
 *
 * White rounded panel with a light-blue header (title, optional subtitle,
 * close button) and a scrolling body. Escape closes it only when
 * `showCloseIcon` is on. Children only mount while it's open.
 */
export default function Popup({
  children,
  show,
  title,
  subtitle,
  onClose,
  showCloseIcon = true,
  size = "md",
}: PopupProps) {
  const titleId = useId();
  const subtitleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const { setIsShow } = usePopup();

  // Latest values for the native event handlers.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const closableRef = useRef(showCloseIcon);
  closableRef.current = showCloseIcon;
  // Set while we close the dialog ourselves, so its `close` event is ignored.
  const selfClosingRef = useRef(false);

  useEffect(() => {
    setIsShow?.(!!show);
  }, [show, setIsShow]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!show || !dialog) return;
    const opener = document.activeElement as HTMLElement | null;
    selfClosingRef.current = false;
    if (!dialog.open) dialog.showModal();
    panelRef.current?.focus({ preventScroll: true });
    // Lock page scrolling behind the popup.
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      selfClosingRef.current = true;
      if (dialog.open) dialog.close();
      opener?.focus?.({ preventScroll: true });
    };
  }, [show]);

  if (!show) return null;

  const handleCancel = (e: React.SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
    if (closableRef.current) onCloseRef.current?.();
  };

  const handleNativeClose = () => {
    if (selfClosingRef.current) return;
    // Some browsers close on a repeated Escape even after preventDefault.
    const dialog = dialogRef.current;
    if (closableRef.current) onCloseRef.current?.();
    else if (dialog?.isConnected && !dialog.open) dialog.showModal();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={subtitle ? subtitleId : undefined}
      onCancel={handleCancel}
      onClose={handleNativeClose}
      className="m-0 h-full max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-3 backdrop:bg-brand-primary-200/50 backdrop:backdrop-blur-sm sm:p-6"
    >
      <div className="flex h-full w-full items-center justify-center">
        <div
          ref={panelRef}
          tabIndex={-1}
          className={`relative flex max-h-full w-full flex-col overflow-hidden rounded-xl bg-white text-left shadow-2xl outline-none ${SIZES[size]}`}
        >
          {title || showCloseIcon ? (
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-brand-tertiary-100 bg-brand-tertiary-10 px-6 py-4 sm:px-8">
              <div className="min-w-0">
                {title ? (
                  <h2
                    id={titleId}
                    className="font-oswald text-xl font-semibold text-brand-primary-200"
                  >
                    {title}
                  </h2>
                ) : null}
                {subtitle ? (
                  <p id={subtitleId} className="mt-0.5 text-sm text-gray-500">
                    {subtitle}
                  </p>
                ) : null}
              </div>
              {showCloseIcon ? (
                <button
                  type="button"
                  onClick={() => onClose?.()}
                  aria-label="Kapat"
                  className="-mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-brand-tertiary-50 hover:text-brand-primary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50"
                >
                  <MdClose className="h-6 w-6" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ) : null}

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-5 sm:px-8">
            {children}
          </div>
        </div>
      </div>
    </dialog>
  );
}
