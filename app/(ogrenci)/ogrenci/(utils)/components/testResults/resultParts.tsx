import Link from "next/link";
import { ReactNode } from "react";
import { MdChevronRight } from "react-icons/md";
import Widget from "@/app/(ogrenci)/ogrenci/(utils)/components/widget/widget";
import { Card } from "@/app/(ogrenci)/ogrenci/(utils)/components/card/card";
import { GAUGE_COLORS } from "@/app/(ogrenci)/ogrenci/(utils)/components/speedGauge/speedGauge";

/*
 * Building blocks for the student test-result pages (okuma-anlama
 * results, seviye gelişim): a section with stat tiles, a chart card and a
 * history table.
 */

export const percentColor = (v: number) =>
  v < 50 ? GAUGE_COLORS.low : v < 75 ? GAUGE_COLORS.mid : GAUGE_COLORS.high;

/** Small orange pill link, e.g. "Gelişimi gör ›". */
export function PillLink({ href, text }: { href: string; text: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-0.5 rounded-full bg-brand-secondary-50 py-1 pl-3 pr-1.5 text-sm font-semibold text-brand-secondary-200 transition hover:bg-brand-secondary-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2"
    >
      {text}
      <MdChevronRight className="h-5 w-5" aria-hidden="true" />
    </Link>
  );
}

export function ResultSection({
  id,
  title,
  link,
  stats,
  chart,
  table,
}: {
  id: string;
  title: string;
  link: { href: string; text: string };
  stats: { icon: ReactNode; label: string; value: string | null }[];
  chart: ReactNode;
  table: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id={id}
          className="font-oswald text-xl font-semibold text-brand-primary-200"
        >
          {title}
        </h2>
        <PillLink href={link.href} text={link.text} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Widget
            key={stat.label}
            icon={stat.icon as any}
            description={stat.label}
            title={stat.value}
          />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Gelişim Grafiği" chart>
          {chart}
        </Card>
        <Card title="Test Geçmişi" chart>
          {table}
        </Card>
      </div>
    </section>
  );
}

export function ResultTable({
  headers,
  children,
}: {
  headers: string[];
  children: ReactNode;
}) {
  return (
    <div className="h-full overflow-y-auto rounded-lg border border-brand-tertiary-100">
      <table className="w-full text-left text-sm tabular-nums">
        <thead className="sticky top-0 bg-brand-tertiary-10 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col" className="px-3 py-2 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-brand-tertiary-50 [&>tr:hover]:bg-brand-tertiary-10">
          {children}
        </tbody>
      </table>
    </div>
  );
}

export function PercentCell({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="flex items-center gap-2">
      <div
        aria-hidden="true"
        className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-brand-tertiary-50 sm:block"
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: percentColor(pct) }}
        />
      </div>
      <span className="font-semibold text-brand-primary-200">%{value}</span>
    </div>
  );
}
