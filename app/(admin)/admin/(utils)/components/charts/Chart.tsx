"use client";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import ChartSkeleton from "@/app/(ogrenci)/ogrenci/(utils)/components/Charts/chartSkeleton";

// ApexCharts touches `window`, so it is client-only. The skeleton keeps the
// card from being blank while it downloads.
const ApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => (
    <div className="h-[300px]">
      <ChartSkeleton />
    </div>
  ),
});

type Props = {
  type: "area" | "bar" | "line" | "donut" | "pie";
  series: NonNullable<ApexOptions["series"]>;
  options?: ApexOptions;
  height?: number | string;
};

// Brand palette from tailwind.config (navy, orange, then lighter tints).
// ApexCharts needs hex values, not Tailwind classes.
const BRAND_COLORS = [
  "#1D4E89", // brand-primary-100
  "#FF7A00", // brand-secondary-300
  "#3E7CB1", // brand-primary-50
  "#FFA94D", // brand-secondary-150
  "#0B2545", // brand-primary-200
  "#94A3B8", // neutral
];

const baseOptions: ApexOptions = {
  chart: {
    toolbar: { show: false },
    fontFamily: "inherit",
    zoom: { enabled: false },
    foreColor: "#6B7280",
  },
  dataLabels: { enabled: false },
  legend: { position: "bottom" },
  colors: BRAND_COLORS,
  grid: { borderColor: "#EAF2FA", strokeDashArray: 4 },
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
