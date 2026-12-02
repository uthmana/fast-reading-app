"use client";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  MdCheck,
  MdContentCopy,
  MdKey,
  MdLock,
  MdPerson,
  MdShare,
} from "react-icons/md";

type Props = {
  userInfo: {
    name: string;
    username: string;
    password: string;
  };
};

type CopyKey = "username" | "password" | "message";

/** Initials from a Turkish name, e.g. "ayşe yılmaz" → "AY". */
const initials = (name?: string) =>
  (name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toLocaleUpperCase("tr-TR"))
    .join("") || "?";

/** Clipboard API with a textarea fallback for non-HTTPS (e.g. LAN) setups. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  }
}

/**
 * Message staff can paste into WhatsApp/SMS. Kept short and plain because
 * the reader is often a 2nd–3rd grader or their parent.
 */
const loginMessage = ({ name, username, password }: Props["userInfo"]) =>
  [
    `Merhaba ${name ?? ""},`.trim(),
    "Hızlı okuma giriş bilgilerin:",
    `Giriş adresi: ${window.location.origin}/ogrenci-giris`,
    `Kullanıcı adı: ${username}`,
    `Şifre: ${password}`,
  ].join("\n");

const chip =
  "group inline-flex max-w-full items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50";

function CopyChip({
  label,
  value,
  icon,
  copied,
  onCopy,
  mono = false,
}: {
  label: string;
  value?: string;
  icon: React.ReactNode;
  copied: boolean;
  onCopy: () => void;
  mono?: boolean;
}) {
  if (!value) return null;
  return (
    <button
      type="button"
      onClick={onCopy}
      title={`${label} kopyala`}
      aria-label={`${label}: ${value}. Kopyala`}
      className={`${chip} ${
        copied
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-brand-tertiary-100 bg-brand-tertiary-10 text-gray-700 hover:border-brand-primary-50 hover:bg-white"
      }`}
    >
      <span aria-hidden="true" className="shrink-0 text-gray-400">
        {icon}
      </span>
      <span
        className={`truncate ${
          mono ? "font-mono text-[13px] tracking-wider" : "font-medium"
        }`}
      >
        {value}
      </span>
      {copied ? (
        <MdCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <MdContentCopy
          className="h-3.5 w-3.5 shrink-0 text-gray-400 group-hover:text-brand-primary-100"
          aria-hidden="true"
        />
      )}
    </button>
  );
}

const POPOVER_GAP = 6;
const POPOVER_HEIGHT = 120;

/**
 * Name for the students table. Login details live in a hover card so rows
 * stay compact; the key button opens it on touch and keyboard. The password
 * is shown on purpose: staff copy it to share with a student who forgot it.
 */
export default function UserInfo({ userInfo }: Props) {
  const [copied, setCopied] = useState<CopyKey | null>(null);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    up: boolean;
  } | null>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  const cardId = useId();
  const hasLogin = Boolean(userInfo?.username || userInfo?.password);
  const open = pos !== null;

  const show = () => {
    clearTimeout(closeTimer.current);
    const rect = anchorRef.current?.getBoundingClientRect();
    if (!rect) return;
    const up = rect.bottom + POPOVER_HEIGHT > window.innerHeight;
    setPos({
      top: up ? rect.top - POPOVER_GAP : rect.bottom + POPOVER_GAP,
      left: rect.left,
      up,
    });
  };
  const hide = () => setPos(null);
  const hideSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(hide, 150);
  };

  useEffect(
    () => () => {
      clearTimeout(copyTimer.current);
      clearTimeout(closeTimer.current);
    },
    [],
  );

  // A fixed card would drift away from its row, so close on scroll/resize;
  // also close on Escape and on taps outside (touch has no mouseleave).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!anchorRef.current?.contains(t) && !cardRef.current?.contains(t))
        hide();
    };
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const copy = async (key: CopyKey, text: string) => {
    if (!(await copyText(text))) return;
    setCopied(key);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(null), 1800);
  };

  const status =
    copied === "username"
      ? "Kullanıcı adı kopyalandı"
      : copied === "password"
        ? "Şifre kopyalandı"
        : copied === "message"
          ? "Giriş bilgileri kopyalandı"
          : "";

  return (
    <span
      ref={anchorRef}
      className="flex min-w-0 items-center gap-3"
      onMouseEnter={hasLogin ? show : undefined}
      onMouseLeave={hasLogin ? hideSoon : undefined}
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-tertiary-50 text-xs font-semibold text-brand-primary-100"
      >
        {initials(userInfo?.name)}
      </span>
      <span className="truncate font-semibold text-brand-primary-200">
        {userInfo?.name}
      </span>
      {hasLogin ? (
        <button
          type="button"
          onClick={() => (open ? hide() : show())}
          aria-expanded={open}
          aria-controls={open ? cardId : undefined}
          aria-label="Giriş bilgilerini göster"
          title="Giriş bilgileri"
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 ${
            open
              ? "bg-brand-tertiary-50 text-brand-primary-100"
              : "text-gray-400 hover:bg-brand-tertiary-50 hover:text-brand-primary-100"
          }`}
        >
          <MdKey className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {status}
      </span>

      {open
        ? createPortal(
            <div
              ref={cardRef}
              id={cardId}
              role="dialog"
              aria-label={`${userInfo?.name ?? ""} giriş bilgileri`}
              onMouseEnter={() => clearTimeout(closeTimer.current)}
              onMouseLeave={hideSoon}
              style={{
                top: pos.top,
                left: pos.left,
                transform: pos.up ? "translateY(-100%)" : undefined,
              }}
              className="fixed z-30 w-max max-w-[min(20rem,calc(100vw-1.5rem))] rounded-lg border border-brand-tertiary-100 bg-white p-3 text-sm shadow-lg"
            >
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Giriş bilgileri
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <CopyChip
                  label="Kullanıcı adı"
                  value={userInfo?.username}
                  icon={<MdPerson className="h-3.5 w-3.5" />}
                  copied={copied === "username"}
                  onCopy={() => copy("username", userInfo.username)}
                />
                <CopyChip
                  label="Şifre"
                  value={userInfo?.password}
                  icon={<MdLock className="h-3.5 w-3.5" />}
                  copied={copied === "password"}
                  onCopy={() => copy("password", userInfo.password)}
                  mono
                />
              </div>
              {userInfo?.username && userInfo?.password ? (
                <button
                  type="button"
                  onClick={() => copy("message", loginMessage(userInfo))}
                  title="Giriş adresi, kullanıcı adı ve şifreyi mesaj olarak kopyala"
                  className={`${chip} mt-2 w-full justify-center font-semibold ${
                    copied === "message"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-brand-tertiary-100 text-brand-primary-100 hover:bg-brand-tertiary-10"
                  }`}
                >
                  {copied === "message" ? (
                    <MdCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <MdShare className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copied === "message"
                    ? "Kopyalandı"
                    : "Bilgileri mesaj olarak kopyala"}
                </button>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </span>
  );
}
