import React, { ReactNode, useEffect, useId } from "react";
import { MdClose } from "react-icons/md";
import { usePopup } from "../../providers/popupProvider";

const SIZES = {
  sm: "max-w-md",
  md: "max-w-[700px]",
  lg: "max-w-[900px]",
  xl: "max-w-[90vw]",
};

type Popup = {
  overlayClass?: string;
  /** Extra classes for the panel; prefer `size`. */
  bodyClass?: string;
  onClose?: (e?: any) => void;
  children?: ReactNode;
  show?: boolean;
  title?: string;
  /** Small text under the title. */
  subtitle?: string;
  showCloseIcon?: boolean;
  /** Extra classes for the header. */
  titleClass?: string;
  size?: keyof typeof SIZES;
};

/**
 * Admin modal: white rounded panel with a header (title, optional subtitle,
 * close button) and a scrolling body. Escape closes it when `showCloseIcon`
 * is on; clicking the overlay doesn't, so a half-filled form isn't lost.
 */
export default function Popup({
  children,
  show,
  title,
  subtitle,
  bodyClass = "",
  onClose,
  showCloseIcon = true,
  overlayClass = "",
  titleClass = "",
  size = "md",
}: Popup) {
  const titleId = useId();
  const { setIsShow } = usePopup();

  useEffect(() => {
    if (setIsShow) {
      setIsShow(show);
    }
  }, [show]);

  useEffect(() => {
    if (!show || !showCloseIcon) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [show, showCloseIcon, onClose]);

  if (!show) {
    return null;
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex h-full w-full items-center justify-center bg-brand-primary-200/50 p-3 backdrop-blur-sm sm:p-6 ${overlayClass}`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={`relative flex max-h-full w-full flex-col overflow-hidden rounded-xl bg-white text-left shadow-2xl ${SIZES[size]} ${bodyClass}`}
      >
        {title || showCloseIcon ? (
          <div
            className={`flex shrink-0 items-start justify-between gap-4 border-b border-brand-tertiary-100 bg-brand-tertiary-10 px-6 py-4 sm:px-8 ${titleClass}`}
          >
            <div className="min-w-0">
              {title ? (
                <h2
                  id={titleId}
                  className="truncate font-oswald text-xl font-semibold text-brand-primary-200"
                >
                  {title}
                </h2>
              ) : null}
              {subtitle ? (
                <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>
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

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto py-5">{children}</div>
      </div>
    </div>
  );
}
