"use client";
import dynamic from "next/dynamic";
import ChartSkeleton from "./chartSkeleton";

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => <ChartSkeleton />,
});

const BarChart = ({
  chartData,
  chartOptions,
}: {
  chartData: any;
  chartOptions: any;
}) => {
  return (
    <Chart
      options={chartOptions}
      type="bar"
      width="100%"
      height="100%"
      series={chartData}
    />
  );
};

export default BarChart;
