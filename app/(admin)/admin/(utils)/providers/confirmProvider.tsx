"use client";
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import Popup from "../components/popup/popup";

type ConfirmOptions = {
  title: string;
  message: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  /** "danger": red button, and focus starts on Vazgeç. */
  tone?: "danger" | "default";
};

type NotifyOptions = {
  title: string;
  message: React.ReactNode;
  buttonText?: string;
};

type Request =
  | ({ kind: "confirm" } & ConfirmOptions & {
        resolve: (ok: boolean) => void;
      })
  | ({ kind: "notify" } & NotifyOptions & { resolve: (ok: boolean) => void });

type ConfirmContextType = {
  /** Asks in the admin popup; true when the user confirms. */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  /** Tells something in the admin popup; resolves when it is closed. */
  notify: (options: NotifyOptions) => Promise<void>;
};

const ConfirmContext = createContext<ConfirmContextType | null>(null);

const buttonBase =
  "inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2";

/**
 * The admin panel's own confirm and alert, in place of the browser's
 * `confirm()`/`alert()`: a small Popup with the message and buttons.
 * One request at a time; a new one cancels the one still open.
 */
export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);
  const requestRef = useRef<Request | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const okRef = useRef<HTMLButtonElement>(null);

  const open = useCallback((next: Request) => {
    requestRef.current?.resolve(false);
    requestRef.current = next;
    setRequest(next);
  }, []);

  const finish = useCallback((ok: boolean) => {
    const current = requestRef.current;
    requestRef.current = null;
    setRequest(null);
    current?.resolve(ok);
  }, []);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) =>
        open({ kind: "confirm", ...options, resolve }),
      ),
    [open],
  );

  const notify = useCallback(
    (options: NotifyOptions) =>
      new Promise<void>((resolve) =>
        open({ kind: "notify", ...options, resolve: () => resolve() }),
      ),
    [open],
  );

  const value = useMemo(() => ({ confirm, notify }), [confirm, notify]);
  const danger = request?.kind === "confirm" && request.tone === "danger";

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      <Popup
        // A fresh dialog per request, so focus and text never carry over.
        key={request ? request.title + String(request.message) : "none"}
        show={Boolean(request)}
        onClose={() => finish(false)}
        title={request?.title}
        size="sm"
        // Danger: start on Vazgeç, so a stray Enter doesn't delete.
        initialFocusRef={danger ? cancelRef : okRef}
      >
        {request ? (
          <div className="flex flex-col gap-6 px-6 sm:px-8">
            <div className="text-sm leading-relaxed text-gray-700">
              {request.message}
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              {request.kind === "confirm" ? (
                <button
                  ref={cancelRef}
                  type="button"
                  onClick={() => finish(false)}
                  className={`${buttonBase} border border-brand-tertiary-100 bg-white text-brand-primary-200 hover:bg-brand-tertiary-10`}
                >
                  {request.cancelText ?? "Vazgeç"}
                </button>
              ) : null}
              <button
                ref={okRef}
                type="button"
                onClick={() => finish(true)}
                className={`${buttonBase} text-white shadow-sm ${
                  danger
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-brand-secondary-300 hover:bg-brand-secondary-200"
                }`}
              >
                {request.kind === "confirm"
                  ? (request.confirmText ?? "Onayla")
                  : (request.buttonText ?? "Tamam")}
              </button>
            </div>
          </div>
        ) : null}
      </Popup>
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const context = useContext(ConfirmContext);
  if (!context) throw new Error("useConfirm needs a ConfirmProvider");
  return context;
}
