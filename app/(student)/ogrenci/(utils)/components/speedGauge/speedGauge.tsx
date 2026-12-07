import React from "react";

/**
 * Semicircle speedometer drawn as plain SVG (no client hooks), so it renders
 * in the server HTML: no blank space or layout shift while a chart lib loads.
 */

export type GaugeZone = {
  /** Upper bound of the zone; zones are ascending and the last `to` is `max`. */
  to: number;
  color: string;
  /** Status shown under the value while the needle is in this zone. */
  label?: string;
};

type GaugeProps = {
  value: number | null | undefined;
  max: number;
  /** Caption under the number, e.g. "Okuma Hızınız". */
  label: string;
  /** "kl/dk", "%" … */
  unit?: string;
  /** Put the unit before the number ("%72", Turkish style) instead of after. */
  prefixUnit?: boolean;
  zones?: GaugeZone[];
  size?: "sm" | "md";
  className?: string;
};

export const GAUGE_COLORS = {
  low: "#EF4444",
  mid: "#3E7CB1",
  high: "#10B981",
};

export const PERCENT_ZONES: GaugeZone[] = [
  { to: 40, color: GAUGE_COLORS.low, label: "Çok zayıf, geliştirin" },
  { to: 60, color: GAUGE_COLORS.mid, label: "Biraz daha gayret" },
  { to: 100, color: GAUGE_COLORS.high, label: "Çok güzel, devam et" },
];

// Geometry (SVG user units). Fraction 0 → left end, 1 → right end.
const CX = 100;
const CY = 100;
const R = 80;
const STROKE = 12;

// Node and the browser can differ in the last bits of Math.cos/sin, which
// breaks hydration of the SVG attributes; 0.01 units is far below a pixel.
const round = (n: number) => Math.round(n * 100) / 100;

const polar = (radius: number, fraction: number) => {
  const angle = Math.PI * (1 + fraction); // 180° → 360°
  return {
    x: round(CX + radius * Math.cos(angle)),
    y: round(CY + radius * Math.sin(angle)),
  };
};

const arcPath = (from: number, to: number) => {
  const start = polar(R, from);
  const end = polar(R, to);
  return `M ${start.x} ${start.y} A ${R} ${R} 0 0 1 ${end.x} ${end.y}`;
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export default function SpeedGauge({
  value,
  max,
  label,
  unit = "",
  prefixUnit = false,
  zones = PERCENT_ZONES,
  size = "md",
  className = "",
}: GaugeProps) {
  const hasValue = typeof value === "number" && Number.isFinite(value);
  const safeValue = hasValue ? Math.max(0, value as number) : 0;
  const fraction = max > 0 ? clamp01(safeValue / max) : 0;
  const needleDeg = -90 + 180 * fraction;

  const activeZone = hasValue
    ? (zones.find((z) => safeValue <= z.to) ?? zones[zones.length - 1])
    : undefined;

  const display = hasValue
    ? Math.round(safeValue).toLocaleString("tr-TR")
    : "—";
  const valueText = hasValue
    ? prefixUnit
      ? `${unit}${display}`
      : `${display} ${unit}`.trim()
    : "veri yok";

  const isSmall = size === "sm";

  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={hasValue ? Math.min(safeValue, max) : undefined}
      aria-valuetext={valueText}
      aria-label={label}
      className={`mx-auto flex w-full flex-col items-center ${
        isSmall ? "max-w-[200px]" : "max-w-[260px]"
      } ${className}`}
    >
      <svg
        viewBox="0 0 200 116"
        className="block w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Track */}
        <path
          d={arcPath(0, 1)}
          fill="none"
          stroke="#EAF2FA"
          strokeWidth={STROKE}
        />

        {/* Zones: faint full range + solid fill up to the value */}
        {zones.map((zone, idx) => {
          const from = max > 0 ? clamp01((zones[idx - 1]?.to ?? 0) / max) : 0;
          const to = max > 0 ? clamp01(zone.to / max) : 0;
          const filledTo = Math.min(to, fraction);
          return (
            <g key={`${zone.to}-${idx}`}>
              {to > from ? (
                <path
                  d={arcPath(from, to)}
                  fill="none"
                  stroke={zone.color}
                  strokeOpacity={0.2}
                  strokeWidth={STROKE}
                />
              ) : null}
              {hasValue && filledTo > from ? (
                <path
                  d={arcPath(from, filledTo)}
                  fill="none"
                  stroke={zone.color}
                  strokeWidth={STROKE}
                />
              ) : null}
            </g>
          );
        })}

        {/* Ticks */}
        {Array.from({ length: 11 }, (_, i) => {
          const major = i % 5 === 0;
          const p1 = polar(R - STROKE / 2 - (major ? 10 : 6), i / 10);
          const p2 = polar(R - STROKE / 2 - 2, i / 10);
          return (
            <line
              key={i}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={major ? "#94A3B8" : "#CBD5E1"}
              strokeWidth={major ? 2 : 1.25}
              strokeLinecap="round"
            />
          );
        })}

        {/* Min / max labels */}
        <text
          x={CX - R}
          y={CY + 15}
          textAnchor="middle"
          fontSize="10"
          fill="#64748B"
        >
          0
        </text>
        <text
          x={CX + R}
          y={CY + 15}
          textAnchor="middle"
          fontSize="10"
          fill="#64748B"
        >
          {max.toLocaleString("tr-TR")}
        </text>

        {/* Needle */}
        <g
          className="animate-gauge-needle transition-transform duration-1000 ease-out motion-reduce:animate-none motion-reduce:transition-none"
          style={
            {
              transformBox: "view-box",
              transformOrigin: `${CX}px ${CY}px`,
              transform: `rotate(${needleDeg}deg)`,
              "--gauge-angle": `${needleDeg}deg`,
            } as React.CSSProperties
          }
        >
          <polygon
            points={`${CX - 3.5},${CY} ${CX},${CY - R + 14} ${CX + 3.5},${CY}`}
            fill="#0B2545"
          />
        </g>
        <circle cx={CX} cy={CY} r={8} fill="#0B2545" />
        <circle cx={CX} cy={CY} r={3} fill="#fff" />
      </svg>

      <div className="-mt-1 flex flex-col items-center text-center">
        <p
          className={`font-oswald font-semibold leading-none text-brand-primary-200 ${
            isSmall ? "text-2xl" : "text-3xl"
          }`}
        >
          {hasValue && prefixUnit ? (
            <span className="mr-0.5 text-[0.6em] font-normal text-gray-500">
              {unit}
            </span>
          ) : null}
          {display}
          {hasValue && !prefixUnit && unit ? (
            <span className="ml-1 text-[0.5em] font-normal text-gray-500">
              {unit}
            </span>
          ) : null}
        </p>
        <p className={`mt-1 text-gray-500 ${isSmall ? "text-xs" : "text-sm"}`}>
          {label}
        </p>
        {activeZone?.label ? (
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-tertiary-10 px-2.5 py-0.5 text-xs font-medium text-gray-700 ring-1 ring-brand-tertiary-100">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: activeZone.color }}
              aria-hidden="true"
            />
            {activeZone.label}
          </span>
        ) : null}
      </div>
    </div>
  );
}
