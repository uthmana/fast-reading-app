/**
 * Loading placeholder shaped like the tableBuilder card: toolbar, light-blue
 * header row and body rows.
 */
export function TableSkeleton({ columns = 5 }: { columns?: number }) {
  const cols = Array.from({ length: columns }, (_, i) => i);
  return (
    <div
      role="status"
      className="w-full overflow-hidden rounded-xl border border-brand-tertiary-100 bg-white shadow-sm"
    >
      <span className="sr-only">Yükleniyor</span>
      <div aria-hidden="true" className="animate-pulse">
        <div className="flex items-center justify-between gap-3 border-b border-brand-tertiary-50 px-4 py-3">
          <div className="h-10 w-full rounded-lg bg-brand-tertiary-50 sm:w-80" />
          <div className="hidden h-9 w-24 rounded-lg bg-brand-tertiary-50 sm:block" />
        </div>
        <div className="flex gap-6 bg-brand-tertiary-10 px-4 py-3">
          {cols.map((i) => (
            <div key={i} className="h-3 flex-1 rounded bg-brand-tertiary-100" />
          ))}
        </div>
        <div className="divide-y divide-brand-tertiary-50">
          {[1, 2, 3, 4, 5, 6].map((row) => (
            <div key={row} className="flex gap-6 px-4 py-4">
              {cols.map((i) => (
                <div key={i} className="flex flex-1 flex-col gap-1.5">
                  <div className="h-2 w-3/4 rounded bg-brand-tertiary-50" />
                  <div className="h-2 w-1/2 rounded bg-brand-tertiary-50" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Placeholder rows rendered inside a tableBuilder `<tbody>` while loading. */
export function TableCellSkeleton({
  columnLength = 1,
}: {
  columnLength: number;
}) {
  const cells = Array.from({ length: columnLength + 1 }, (_, i) => i);

  return (
    <>
      {[1, 2, 3, 4, 5, 6, 7].map((row) => (
        <tr key={row} className="animate-pulse text-sm">
          {cells.map((idx) => (
            <td key={idx} className="px-3 py-4 first:pl-4 last:pr-4">
              <div className="flex flex-col gap-1">
                <div className="h-[6px] w-10 rounded-lg bg-brand-tertiary-50 md:w-20" />
                <div className="h-1 w-5 rounded-lg bg-brand-tertiary-50 md:w-10" />
              </div>
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
