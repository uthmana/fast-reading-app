"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import {
  MdImage,
  MdLink,
  MdPictureAsPdf,
  MdPrint,
  MdVerified,
} from "react-icons/md";
import type { IconType } from "react-icons";
import Icon from "@/app/(student)/ogrenci/(utils)/components/icons/Icon";
import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import {
  brand,
  brandContacts,
  Certificate,
  certificateYear,
  formatDate,
} from "../../helpers";

const W = 1123; // A4 landscape @ 96dpi
const H = 794;

/** Decorative line-wave ornament (deterministic, so SSR == client). */
function Waves({ className, color }: { className: string; color: string }) {
  const lines = Array.from({ length: 22 }, (_, i) => {
    const t = i / 21;
    const pts: string[] = [];
    for (let x = 0; x <= 330; x += 6) {
      const y =
        60 +
        i * 11 +
        Math.sin(x / 38 + t * 3.2) * (18 + t * 26) +
        Math.cos(x / 70 - t * 2) * 14 -
        (x / 330) * 40;
      pts.push(`${x === 0 ? "M" : "L"}${x} ${y.toFixed(1)}`);
    }
    return { d: pts.join(" "), o: 0.18 + (1 - Math.abs(t - 0.5) * 2) * 0.5 };
  });
  return (
    <svg className={`waves ${className}`} viewBox="0 0 330 330" aria-hidden>
      {lines.map((l, i) => (
        <path
          key={i}
          d={l.d}
          fill="none"
          stroke={color}
          strokeWidth="1.2"
          opacity={l.o}
        />
      ))}
    </svg>
  );
}

/** Shrinks long names so they fit in two lines instead of being cut off. */
function holderFontSize(name: string) {
  if (name.length > 40) return 46;
  if (name.length > 28) return 54;
  return 62;
}

/** Orange rosette with ribbon tails. */
function Seal({ year }: { year: number | null }) {
  const points = Array.from({ length: 48 }, (_, i) => {
    const r = i % 2 === 0 ? 78 : 71;
    const a = (i / 48) * Math.PI * 2;
    return `${(90 + r * Math.sin(a)).toFixed(2)},${(90 - r * Math.cos(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <svg className="seal" viewBox="0 0 180 236" aria-hidden>
      <path d="M52 140 L30 226 L58 208 L72 234 L92 150 Z" fill="#CC6200" />
      <path d="M128 140 L150 226 L122 208 L108 234 L88 150 Z" fill="#FF7A00" />
      <polygon points={points} fill="#FF7A00" />
      <circle cx="90" cy="90" r="62" fill="#0B2545" />
      <circle
        cx="90"
        cy="90"
        r="54"
        fill="none"
        stroke="#FFA94D"
        strokeWidth="1.5"
        strokeDasharray="3 4"
      />
      <path
        d="M90 46 l5.3 10.8 11.9 1.7 -8.6 8.4 2 11.8 -10.6 -5.6 -10.6 5.6 2 -11.8 -8.6 -8.4 11.9 -1.7 Z"
        fill="#FFA94D"
      />
      <text
        x="90"
        y="104"
        textAnchor="middle"
        fill="#ffffff"
        fontFamily="var(--font-roboto), Arial, sans-serif"
        fontWeight="700"
        fontSize="15"
        letterSpacing="3"
      >
        BAŞARI
      </text>
      {year && (
        <text
          x="90"
          y="128"
          textAnchor="middle"
          fill="#FFD8A8"
          fontFamily="var(--font-oswald), Arial, sans-serif"
          fontWeight="500"
          fontSize="20"
          letterSpacing="2"
        >
          {year}
        </text>
      )}
    </svg>
  );
}

/** Secondary hero action: white outline pill on the navy background. */
function ActionButton({
  icon: IconComponent,
  onClick,
  disabled,
  children,
}: {
  icon: IconType;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60"
    >
      <IconComponent className="h-5 w-5" aria-hidden="true" />
      {children}
    </button>
  );
}

/**
 * The certificate laid out for phones, where the scaled-down A4 canvas is too
 * small to read. Same content and look; downloads and print still use the A4
 * canvas. aria-hidden because the canvas section carries an sr-only summary.
 */
function MobileCertificate({
  cert,
  verifyUrl,
  completion,
  year,
}: {
  cert: Certificate;
  verifyUrl: string;
  completion: string | null;
  year: number | null;
}) {
  return (
    <section
      aria-hidden="true"
      className="overflow-hidden rounded-xl border border-brand-tertiary-100 bg-white shadow-sm sm:hidden print:hidden"
    >
      <div className="flex items-center justify-between gap-4 border-b-4 border-brand-secondary-300 bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 px-5 py-5 text-white">
        <div className="min-w-0">
          <Icon name="logo" logoText={companyInfo.logo} className="h-8" />
          <p className="mt-2 text-[10px] font-medium tracking-[0.3em] text-white/70">
            {brand.tagline}
          </p>
        </div>
        <div className="w-16 shrink-0 [&>svg]:h-auto [&>svg]:w-full">
          <Seal year={year} />
        </div>
      </div>

      <div className="px-5 py-6">
        <p className="text-xs font-bold tracking-[0.25em] text-brand-secondary-300">
          {(cert.heading ?? "Başarı Sertifikası").toLocaleUpperCase("tr-TR")}
        </p>
        <p className="mt-1 font-oswald text-5xl font-medium leading-none text-brand-primary-200">
          Sertifika
        </p>
        <p className="mt-5 text-sm text-gray-500">
          Bu sertifika, aşağıda adı geçen katılımcıya verilmiştir.
        </p>
        <p className="mt-1 break-words font-oswald text-3xl font-medium leading-tight text-brand-primary-200">
          {cert.holderName}
        </p>
        <div className="mt-3 h-1 w-14 rounded-full bg-gradient-to-r from-brand-secondary-300 to-brand-secondary-150" />
        <p className="mt-3 font-bold text-brand-primary-100">
          {cert.program} Eğitimi
        </p>
        <p className="mt-2 text-sm leading-relaxed text-gray-700">
          {cert.description}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div>
            <p className="border-b border-gray-300 pb-2 font-bold text-brand-primary-200">
              {brand.name}
            </p>
            <p className="mt-1.5 text-[10px] font-medium tracking-widest text-gray-500">
              {brand.signerLabel.toLocaleUpperCase("tr-TR")}
            </p>
          </div>
          <div>
            <p className="border-b border-gray-300 pb-2 font-bold text-brand-primary-200">
              {completion ?? "—"}
            </p>
            <p className="mt-1.5 text-[10px] font-medium tracking-widest text-gray-500">
              EĞİTİM BİTİŞ TARİHİ
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-4 rounded-lg bg-brand-tertiary-10 p-3">
          <div className="shrink-0 rounded-md bg-white p-1.5 leading-none shadow-sm">
            <QRCodeSVG
              value={verifyUrl}
              size={84}
              level="M"
              marginSize={0}
              bgColor="#ffffff"
              fgColor={brand.ink}
            />
          </div>
          <div className="min-w-0 text-xs text-gray-500">
            <p>Doğrulamak için okutun</p>
            <p className="font-bold text-brand-primary-200">{cert.serial}</p>
            {brandContacts.map((line, i) => (
              <p key={line} className={`break-all ${i === 0 ? "mt-2" : ""}`}>
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function CertificateView({
  cert,
  verifyUrl,
}: {
  cert: Certificate;
  verifyUrl: string;
}) {
  const fitRef = useRef<HTMLDivElement>(null);
  const certRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [busy, setBusy] = useState<null | "pdf" | "png">(null);
  const [status, setStatus] = useState("");

  // Scale the fixed-size certificate to the available width.
  useEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / W));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const render = useCallback(async () => {
    if (!certRef.current) throw new Error("not ready");
    await document.fonts.ready;
    return toPng(certRef.current, {
      pixelRatio: 2.5,
      cacheBust: true,
      width: W,
      height: H,
    });
  }, []);

  const fileBase = `sertifika-${cert.serial}`;

  const downloadPng = async () => {
    try {
      setBusy("png");
      setStatus("");
      const url = await render();
      const a = document.createElement("a");
      a.href = url;
      a.download = `${fileBase}.png`;
      a.click();
    } catch {
      setStatus("PNG oluşturulamadı. Lütfen tekrar deneyin.");
    } finally {
      setBusy(null);
    }
  };

  const downloadPdf = async () => {
    try {
      setBusy("pdf");
      setStatus("");
      const url = await render();
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "px",
        format: [W, H],
        compress: true,
      });
      pdf.addImage(url, "PNG", 0, 0, W, H);
      pdf.setProperties({
        title: `${cert.holderName} - ${cert.program}`,
        subject: cert.serial,
      });
      pdf.save(`${fileBase}.pdf`);
    } catch {
      setStatus("PDF oluşturulamadı. Lütfen tekrar deneyin.");
    } finally {
      setBusy(null);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setStatus("Doğrulama bağlantısı kopyalandı.");
    } catch {
      setStatus(verifyUrl);
    }
  };

  const completion = cert.completionDate
    ? formatDate(cert.completionDate)
    : null;
  const year = cert.completionDate
    ? certificateYear(cert.completionDate)
    : null;

  return (
    <main className="mx-auto w-full max-w-6xl space-y-4 p-3 lg:p-5 print:max-w-none print:space-y-0 print:p-0">
      <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 px-5 py-6 text-white shadow-sm sm:px-8 sm:py-8 print:hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-primary-50/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/4 h-48 w-48 rounded-full bg-brand-secondary-300/20 blur-3xl"
        />

        <div className="relative flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Icon name="logo" logoText={companyInfo.logo} className="h-8" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/15 px-3 py-1 text-sm font-semibold text-green-200 ring-1 ring-green-400/40">
              <MdVerified
                className="h-5 w-5 text-green-300"
                aria-hidden="true"
              />
              Doğrulanmış sertifika
            </span>
          </div>

          <div className="min-w-0">
            <p className="text-sm uppercase tracking-wider text-white/70">
              {cert.program} Eğitimi
            </p>
            <h1 className="mt-1 break-words font-oswald text-3xl font-normal sm:text-4xl">
              {cert.holderName}
            </h1>
            <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-white/80">
              {completion && (
                <div className="flex gap-1.5">
                  <dt className="text-white/60">Bitiş tarihi:</dt>
                  <dd className="font-semibold text-white">{completion}</dd>
                </div>
              )}
              <div className="flex gap-1.5">
                <dt className="text-white/60">Seri No:</dt>
                <dd className="font-semibold text-white">{cert.serial}</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={downloadPdf}
              disabled={!!busy}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-secondary-300 px-5 py-3 font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-brand-secondary-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60"
            >
              <MdPictureAsPdf className="h-6 w-6" aria-hidden="true" />
              {busy === "pdf" ? "Hazırlanıyor…" : "PDF indir"}
            </button>
            <ActionButton
              icon={MdImage}
              onClick={downloadPng}
              disabled={!!busy}
            >
              {busy === "png" ? "Hazırlanıyor…" : "PNG indir"}
            </ActionButton>
            <ActionButton icon={MdPrint} onClick={() => window.print()}>
              Yazdır
            </ActionButton>
            <ActionButton icon={MdLink} onClick={copyLink}>
              Bağlantıyı kopyala
            </ActionButton>
          </div>

          <p role="status" className="min-h-5 break-all text-sm text-white/80">
            {status}
          </p>
        </div>
      </section>

      <MobileCertificate
        cert={cert}
        verifyUrl={verifyUrl}
        completion={completion}
        year={year}
      />

      {/*
        The A4 canvas. On phones it's moved off-screen (not hidden: the PNG/PDF
        export copies its computed styles, so display:none or visibility:hidden
        would export a blank image) and MobileCertificate is shown instead.
      */}
      <section
        aria-label="Sertifika önizlemesi"
        className="min-w-0 rounded-xl border border-brand-tertiary-100 bg-white p-3 shadow-sm max-sm:pointer-events-none max-sm:absolute max-sm:left-[-10000px] max-sm:top-0 max-sm:w-[1123px] max-sm:p-0 sm:p-5 print:border-0 print:p-0 print:shadow-none"
      >
        <p className="sr-only">
          {`${cert.holderName}, ${cert.program} eğitimini ${completion ?? ""} tarihinde tamamladı. Seri numarası ${cert.serial}.`}
        </p>
        <div className="cert-fit" ref={fitRef} style={{ height: H * scale }}>
          <div className="cert-scaler" style={{ transform: `scale(${scale})` }}>
            <div
              className="cert"
              ref={certRef}
              aria-hidden="true"
              style={{ ["--accent" as string]: brand.accent }}
            >
              <aside className="cert-side">
                <Waves className="side-waves" color="#ffffff" />
                <div className="side-brand">
                  <Icon
                    name="logo"
                    logoText={companyInfo.logo}
                    className="side-logo"
                  />
                  <div className="side-tag">{brand.tagline}</div>
                </div>

                <Seal year={year} />

                <div className="side-qr">
                  <div className="qr-tile">
                    <QRCodeSVG
                      value={verifyUrl}
                      size={118}
                      level="M"
                      marginSize={0}
                      bgColor="#ffffff"
                      fgColor={brand.ink}
                    />
                  </div>
                  <div className="qr-label">Doğrulamak için okutun</div>
                  <div className="qr-serial">{cert.serial}</div>
                </div>
              </aside>

              <div className="cert-main">
                <Waves className="main-waves" color="#3E7CB1" />
                <div className="kicker">
                  {(cert.heading ?? "Başarı Sertifikası").toLocaleUpperCase(
                    "tr-TR",
                  )}
                </div>
                <div className="title">Sertifika</div>
                <p className="presented">
                  Bu sertifika, aşağıda adı geçen katılımcıya verilmiştir.
                </p>
                <div
                  className="holder"
                  style={{ fontSize: holderFontSize(cert.holderName) }}
                >
                  {cert.holderName}
                </div>
                <div className="rule" />
                <div className="program">{cert.program} Eğitimi</div>
                <p className="desc">{cert.description}</p>

                <div className="cert-footer">
                  <div className="sig">
                    <div className="val">{brand.name}</div>
                    <div className="label">
                      {brand.signerLabel.toLocaleUpperCase("tr-TR")}
                    </div>
                  </div>
                  <div className="sig">
                    <div className="val">{completion ?? "—"}</div>
                    <div className="label">EĞİTİM BİTİŞ TARİHİ</div>
                  </div>
                  <div className="contact">
                    {brandContacts.map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
