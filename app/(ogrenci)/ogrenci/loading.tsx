/**
 * Shown while a student page loads its server data: the outline of the
 * usual page (hero, three stat tiles, a card) so the layout doesn't jump.
 */
export default function Loading() {
  return (
    <div
      aria-busy="true"
      className="flex w-full min-w-0 flex-col gap-5 p-3 lg:p-5"
    >
      <span className="sr-only" role="status">
        Yükleniyor…
      </span>
      <div
        aria-hidden="true"
        className="h-32 animate-pulse rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 opacity-80 sm:h-36"
      />
      <div aria-hidden="true" className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-xl border border-brand-tertiary-100 bg-white"
          />
        ))}
      </div>
      <div
        aria-hidden="true"
        className="h-72 animate-pulse rounded-xl border border-brand-tertiary-100 bg-white"
      />
    </div>
  );
}
