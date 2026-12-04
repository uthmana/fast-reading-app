type Glow = "left" | "right" | "center" | "none";

type Props = {
  tone?: "light" | "dark";
  /** "edges" fades top/bottom only; "radial" fades toward every edge. */
  fade?: "edges" | "radial";
  glow?: Glow;
  /** false keeps only the glow (used by the footer). */
  grid?: boolean;
};

const glowPosition: Record<Exclude<Glow, "none">, string> = {
  left: "-left-48 top-1/4",
  right: "-right-48 top-1/3",
  center: "left-1/2 top-1/3 -translate-x-1/2",
};

/**
 * Decorative background used by every landing section: the hero's 58px
 * square grid plus a soft colour glow. Place it as the first child of a
 * `relative isolate overflow-hidden` section; it sits behind the content.
 */
export default function SectionBackground({
  tone = "light",
  fade = "edges",
  glow = "none",
  grid = true,
}: Props) {
  const dark = tone === "dark";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {glow !== "none" && (
        <>
          <div
            className={`absolute h-[30rem] w-[30rem] rounded-full blur-[120px] ${glowPosition[glow]} ${
              dark ? "bg-brand-primary-50/40" : "bg-brand-primary-50/15"
            }`}
          />
          <div
            className={`absolute bottom-[-12rem] h-[24rem] w-[24rem] rounded-full blur-[130px] ${
              glow === "left" ? "right-0" : "left-1/4"
            } ${dark ? "bg-brand-secondary-300/20" : "bg-brand-secondary-150/15"}`}
          />
        </>
      )}
      {grid && (
        <div
          className={`section-grid absolute inset-0 ${dark ? "section-grid-dark" : ""} ${
            fade === "radial" ? "section-grid-radial" : ""
          }`}
        />
      )}
    </div>
  );
}
