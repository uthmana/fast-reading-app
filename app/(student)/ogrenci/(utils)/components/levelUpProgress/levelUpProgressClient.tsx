"use client";

import {
  MdFormatListNumbered,
  MdSpeed,
  MdTrendingUp,
} from "react-icons/md";
import LineChart from "@/app/(student)/ogrenci/(utils)/components/Charts/lineChart";
import { EmptyChart } from "@/app/(student)/ogrenci/(utils)/components/card/card";
import {
  PercentCell,
  ResultSection,
  ResultTable,
} from "@/app/(student)/ogrenci/(utils)/components/testResults/resultParts";
import type { LevelUpData } from "@/app/(student)/ogrenci/(utils)/helpers/readingScore";

const LEVEL_UP_PATH = "/ogrenci/kelime-egzersizleri/seviye-yukselt";

// Module-level so the chart options stay memoised between renders.
const formatPercent = (v: number) => `%${Math.round(v)}`;

/** Seviye Yükselt results: stat tiles, success chart and test history. */
export default function LevelUpProgressClient({ data }: { data: LevelUpData }) {
  const { points, latest, averageCorrect, count } = data;
  const empty = <EmptyChart href={LEVEL_UP_PATH} />;

  const latestLevel = latest
    ? latest.level !== null
      ? `Seviye ${latest.level} · ${latest.speedMs} ms`
      : latest.speedMs !== null
        ? `${latest.speedMs} ms`
        : null
    : null;

  return (
    <div className="mb-5 flex min-w-0 flex-col gap-6 px-3 lg:px-5">
      <ResultSection
        id="level-up-results"
        title="Seviye Gelişimi"
        link={{ href: LEVEL_UP_PATH, text: "Teste başla" }}
        stats={[
          {
            icon: <MdSpeed className="h-7 w-7" aria-hidden="true" />,
            label: "Son Seviye",
            value: latestLevel,
          },
          {
            icon: <MdTrendingUp className="h-7 w-7" aria-hidden="true" />,
            label: "Ortalama Başarı",
            value: averageCorrect !== null ? `%${averageCorrect}` : null,
          },
          {
            icon: (
              <MdFormatListNumbered className="h-7 w-7" aria-hidden="true" />
            ),
            label: "Test Sayısı",
            value: `${count}`,
          },
        ]}
        chart={
          points.length ? (
            <LineChart
              name="Seviye Geçme Yüzdesi"
              data={points.map((p) => p.correct)}
              categories={points.map((p) => p.date)}
              formatValue={formatPercent}
              min={0}
              max={100}
            />
          ) : (
            empty
          )
        }
        table={
          points.length ? (
            <ResultTable headers={["Tarih", "Kelime", "Hız (ms)", "Başarı"]}>
              {[...points].reverse().map((p, i) => (
                <tr key={`${p.date}-${i}`}>
                  <td className="whitespace-nowrap px-3 py-2 text-gray-600">
                    {p.date}
                  </td>
                  <td className="px-3 py-2 text-brand-primary-200">{p.wpf}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-brand-primary-200">
                    {p.speedMs ?? "—"}
                    {p.level !== null ? (
                      <span className="ml-1.5 whitespace-nowrap rounded-full bg-brand-tertiary-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-primary-100">
                        Sv. {p.level}
                      </span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2">
                    <PercentCell value={p.correct} />
                  </td>
                </tr>
              ))}
            </ResultTable>
          ) : (
            empty
          )
        }
      />
    </div>
  );
}
