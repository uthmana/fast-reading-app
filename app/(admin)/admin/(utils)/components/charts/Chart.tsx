"use client";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";

// ApexCharts touches `window`, so it is client-only.
const ApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

type Props = {
  type: "area" | "bar" | "line" | "donut" | "pie";
  series: NonNullable<ApexOptions["series"]>;
  options?: ApexOptions;
  height?: number | string;
};

const baseOptions: ApexOptions = {
  chart: { toolbar: { show: false }, fontFamily: "inherit", zoom: { enabled: false } },
  dataLabels: { enabled: false },
  legend: { position: "bottom" },
  colors: ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed", "#0891b2"],
  noData: { text: "Veri yok" },
};

export default function Chart({ type, series, options = {}, height = 300 }: Props) {
  return (
    <ApexChart
      type={type}
      series={series}
      height={height}
      width="100%"
      options={{
        ...baseOptions,
        ...options,
        chart: { ...baseOptions.chart, ...options.chart },
      }}
    />
  );
}
