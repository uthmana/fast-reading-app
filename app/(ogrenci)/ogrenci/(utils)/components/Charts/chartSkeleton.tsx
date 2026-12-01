/**
 * Placeholder shown while ApexCharts (large, loaded on demand) downloads,
 * so chart cards aren't blank. `bars` for bar/line charts, `pie` for pies.
 */
export default function ChartSkeleton({
  variant = "bars",
}: {
  variant?: "bars" | "pie";
}) {
  return (
    <div
      role="status"
      className="flex h-full w-full animate-pulse flex-col gap-3 p-2"
    >
      <span className="sr-only">Grafik yükleniyor</span>

      {variant === "pie" ? (
        <>
          <div
            aria-hidden="true"
            className="flex min-h-0 flex-1 items-center justify-center"
          >
            <div className="aspect-square h-full max-h-60 rounded-full bg-brand-tertiary-50" />
          </div>
          <div aria-hidden="true" className="flex justify-center gap-4">
            <div className="h-2 w-20 rounded bg-brand-tertiary-50" />
            <div className="h-2 w-20 rounded bg-brand-tertiary-50" />
          </div>
        </>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
}
