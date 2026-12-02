/**
 * Placeholder shown while ApexCharts (large, loaded on demand) downloads,
 * so chart cards aren't blank.
 */
export default function ChartSkeleton() {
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
      <div
        aria-hidden="true"
        className="h-2 w-full rounded bg-brand-tertiary-50"
      />
    </div>
  );
}
