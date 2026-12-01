"use client";

import Link from "next/link";
import { ReactNode } from "react";
import {
  MdChevronRight,
  MdEmojiEvents,
  MdFormatListNumbered,
  MdPlayCircle,
  MdPsychology,
  MdSpeed,
  MdTrendingUp,
} from "react-icons/md";
import Widget from "@/app/(ogrenci)/ogrenci/(utils)/components/widget/widget";
import LineChart from "@/app/(ogrenci)/ogrenci/(utils)/components/Charts/lineChart";
import {
  Card,
  EmptyChart,
} from "@/app/(ogrenci)/ogrenci/(utils)/components/card/card";
import { GAUGE_COLORS } from "@/app/(ogrenci)/ogrenci/(utils)/components/speedGauge/speedGauge";
import type { ReadingScoreData } from "@/app/(ogrenci)/ogrenci/(utils)/helpers/readingScore";

export type ReadingScoreShow = "all" | "fastReading" | "understanding";

const BASE = "/ogrenci/okuma-anlama-testleri";
const ROUTES = {
  fastReadingTest: `${BASE}/hizli-okuma-testi`,
  understandingTest: `${BASE}/anlama-testi`,
  fastReadingProgress: `${BASE}/hizli-okuma-testi-gelisim`,
  understandingProgress: `${BASE}/anlama-testi-gelisim`,
};

// Module-level so the chart options stay memoised between renders.
const formatWpm = (v: number) => `${Math.round(v)} kelime/dk`;
const formatPercent = (v: number) => `%${Math.round(v)}`;

const percentColor = (v: number) =>
  v < 50 ? GAUGE_COLORS.low : v < 75 ? GAUGE_COLORS.mid : GAUGE_COLORS.high;

export default function ReadingScoreClient({
  data,
  show = "all",
}: {
  data: ReadingScoreData;
  show?: ReadingScoreShow;
}) {
  const isAll = show === "all";
  const { fastReading, understanding } = data;

  return (
    <div className="mb-5 flex min-w-0 flex-col gap-6 px-3 lg:px-5">
      {isAll && <StartHero />}

      {show !== "understanding" && (
        <ResultSection
          id="fast-reading-results"
          title="Hızlı Okuma Sonuçları"
          link={
            isAll
              ? { href: ROUTES.fastReadingProgress, text: "Gelişimi gör" }
              : { href: ROUTES.fastReadingTest, text: "Teste başla" }
          }
          stats={[
            {
              icon: <MdSpeed className="h-7 w-7" aria-hidden="true" />,
              label: "Son Hız",
              value:
                fastReading.latest !== null
                  ? `${fastReading.latest} kelime/dk`
                  : null,
            },
            {
              icon: <MdEmojiEvents className="h-7 w-7" aria-hidden="true" />,
              label: "En Yüksek Hız",
              value:
                fastReading.best !== null
                  ? `${fastReading.best} kelime/dk`
                  : null,
            },
            {
              icon: (
                <MdFormatListNumbered className="h-7 w-7" aria-hidden="true" />
              ),
              label: "Test Sayısı",
              value: `${fastReading.count}`,
            },
          ]}
          chart={
            fastReading.points.length ? (
              <LineChart
                name="Okuma Hızı"
                data={fastReading.points.map((p) => p.wpm)}
                categories={fastReading.points.map((p) => p.date)}
                formatValue={formatWpm}
                min={0}
              />
            ) : (
              <EmptyChart href={ROUTES.fastReadingTest} />
            )
          }
          table={
            fastReading.points.length ? (
              <ResultTable headers={["Tarih", "Hız (kelime/dk)"]}>
                {[...fastReading.points].reverse().map((p, i) => (
                  <tr key={`${p.date}-${i}`}>
                    <td className="px-3 py-2 text-gray-600">{p.date}</td>
                    <td className="px-3 py-2 font-semibold text-brand-primary-200">
                      {p.wpm}
                    </td>
                  </tr>
                ))}
              </ResultTable>
            ) : (
              <EmptyChart href={ROUTES.fastReadingTest} />
            )
          }
        />
      )}

      {show !== "fastReading" && (
        <ResultSection
          id="understanding-results"
          title="Anlama Sonuçları"
          link={
            isAll
              ? { href: ROUTES.understandingProgress, text: "Gelişimi gör" }
              : { href: ROUTES.understandingTest, text: "Teste başla" }
          }
          stats={[
            {
              icon: <MdPsychology className="h-7 w-7" aria-hidden="true" />,
              label: "Son Anlama",
              value:
                understanding.latest !== null
                  ? `%${understanding.latest}`
                  : null,
            },
            {
              icon: <MdTrendingUp className="h-7 w-7" aria-hidden="true" />,
              label: "Ortalama Anlama",
              value:
                understanding.average !== null
                  ? `%${understanding.average}`
                  : null,
            },
            {
              icon: (
                <MdFormatListNumbered className="h-7 w-7" aria-hidden="true" />
              ),
              label: "Test Sayısı",
              value: `${understanding.count}`,
            },
          ]}
          chart={
            understanding.points.length ? (
              <LineChart
                name="Anlama"
                data={understanding.points.map((p) => p.correct)}
                categories={understanding.points.map((p) => p.date)}
                formatValue={formatPercent}
                min={0}
                max={100}
              />
            ) : (
              <EmptyChart href={ROUTES.understandingTest} />
            )
          }
          table={
            understanding.points.length ? (
              <ResultTable headers={["Tarih", "Doğru", "Yanlış", "Anlama"]}>
                {[...understanding.points].reverse().map((p, i) => {
                  const hasTotal = typeof p.totalQuiz === "number";
                  const right = hasTotal
                    ? Math.round(p.totalQuiz! * (p.correct / 100))
                    : null;
                  const wrong = hasTotal
                    ? Math.round(p.totalQuiz! * (1 - p.correct / 100))
                    : null;
                  return (
                    <tr key={`${p.date}-${i}`}>
                      <td className="whitespace-nowrap px-3 py-2 text-gray-600">
                        {p.date}
                      </td>
                      <td className="px-3 py-2 text-emerald-700">
                        {right ?? "—"}
                      </td>
                      <td className="px-3 py-2 text-red-600">
                        {wrong ?? "—"}
                      </td>
                      <td className="px-3 py-2">
                        <PercentCell value={p.correct} />
                      </td>
                    </tr>
                  );
                })}
              </ResultTable>
            ) : (
              <EmptyChart href={ROUTES.understandingTest} />
            )
          }
        />
      )}
    </div>
  );
}

function StartHero() {
  const tests = [
    {
      href: ROUTES.fastReadingTest,
      icon: <MdSpeed className="h-7 w-7" aria-hidden="true" />,
      title: "Hızlı Okuma Testi",
      text: "Bir metni okuyun, dakikada kaç kelime okuduğunuzu ölçelim.",
    },
    {
      href: ROUTES.understandingTest,
      icon: <MdPsychology className="h-7 w-7" aria-hidden="true" />,
      title: "Anlama Testi",
      text: "Metni okuyun, soruları cevaplayın ve anlama oranınızı görün.",
    },
  ];

  return (
    <section
      aria-labelledby="reading-tests-title"
      className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 p-5 text-white shadow-sm sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-primary-50/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 left-1/4 h-48 w-48 rounded-full bg-brand-secondary-300/20 blur-3xl"
      />

      <div className="relative flex flex-col gap-5">
        <div>
          <h2
            id="reading-tests-title"
            className="font-oswald text-2xl font-semibold leading-tight sm:text-3xl"
          >
            Okuma-Anlama Testleri
          </h2>
          <p className="mt-2 text-sm text-white/80 sm:text-base">
            Okuma hızınızı ve anlama oranınızı ölçün, gelişiminizi aşağıdan
            takip edin.
          </p>
        </div>

        <ul className="grid gap-3 md:grid-cols-2">
          {tests.map((test) => (
            <li
              key={test.href}
              className="flex flex-col gap-4 rounded-xl bg-white/10 p-4 ring-1 ring-white/20 sm:flex-row sm:items-center"
            >
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20"
              >
                {test.icon}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-oswald text-lg font-semibold">
                  {test.title}
                </h3>
                <p className="text-sm text-white/75">{test.text}</p>
              </div>
              <Link
                href={test.href}
                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-brand-secondary-300 px-4 py-2.5 font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-brand-secondary-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <MdPlayCircle className="h-5 w-5" aria-hidden="true" />
                Başla
                <span className="sr-only">: {test.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ResultSection({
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
        <Link
          href={link.href}
          className="inline-flex items-center gap-0.5 rounded-full bg-brand-secondary-50 py-1 pl-3 pr-1.5 text-sm font-semibold text-brand-secondary-200 transition hover:bg-brand-secondary-300 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2"
        >
          {link.text}
          <MdChevronRight className="h-5 w-5" aria-hidden="true" />
        </Link>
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

function ResultTable({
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

function PercentCell({ value }: { value: number }) {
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
