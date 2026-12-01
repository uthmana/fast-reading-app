"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  // ApexCharts is large; show a placeholder instead of an empty card while
  // it downloads.
  loading: () => <ChartSkeleton />,
});

function ChartSkeleton() {
  return (
    <div
      role="status"
      className="flex h-full w-full animate-pulse flex-col gap-3 p-2"
    >
      <span className="sr-only">Grafik yükleniyor</span>
      <div aria-hidden="true" className="flex flex-1 items-end gap-2">
        {[40, 55, 45, 65, 60, 75, 70, 85].map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t bg-brand-tertiary-50"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
      <div aria-hidden="true" className="h-2 w-full rounded bg-brand-tertiary-50" />
    </div>
  );
}

/** Smooth area chart for a single series over time (e.g. test results). */
export default function LineChart({
  name,
  data,
  categories,
  formatValue = (v) => `${v}`,
  min,
  max,
}: {
  name: string;
  data: number[];
  /** One label per point, e.g. the test date. */
  categories: string[];
  formatValue?: (value: number) => string;
  min?: number;
  max?: number;
}) {
  const color = companyInfo.chartColor;

  const options = useMemo(
    () => ({
      chart: {
        id: `line-${name}`,
        toolbar: { show: false },
        zoom: { enabled: false },
        fontFamily: "inherit",
      },
      colors: [color],
      stroke: { curve: "smooth" as const, width: 3 },
      fill: {
        type: "gradient",
        gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0.02 },
      },
      markers: {
        size: 4,
        strokeWidth: 2,
        strokeColors: "#fff",
        hover: { size: 6 },
      },
      dataLabels: { enabled: false },
      grid: { borderColor: "#E5EDF5", strokeDashArray: 4 },
      xaxis: {
        categories,
        labels: { rotate: -45, hideOverlappingLabels: true },
        tooltip: { enabled: false },
      },
      yaxis: {
        min,
        max,
        labels: { formatter: (v: number) => `${Math.round(v)}` },
      },
      tooltip: { y: { formatter: (v: number) => formatValue(v) } },
      responsive: [
        {
          breakpoint: 640,
          options: { xaxis: { labels: { show: false } }, markers: { size: 3 } },
        },
      ],
    }),
    [name, color, categories, formatValue, min, max],
  );

  return (
    <Chart
      type="area"
      width="100%"
      height="100%"
      options={options}
      series={[{ name, data }]}
    />
  );
}
