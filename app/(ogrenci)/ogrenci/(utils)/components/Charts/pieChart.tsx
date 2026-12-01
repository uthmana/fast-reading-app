"use client";
import dynamic from "next/dynamic";
import ChartSkeleton from "./chartSkeleton";

const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => <ChartSkeleton variant="pie" />,
});

const PieChart = (props: any) => {
  const { chartData, chartOptions } = props;
  return (
    <Chart
      type="pie"
      width="100%"
      height="100%"
      options={chartOptions}
      series={chartData}
    />
  );
};

export default PieChart;
