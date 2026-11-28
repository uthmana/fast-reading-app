const trustedBy = [
  "Bilim Akademi",
  "Ufuk Koleji",
  "Nova Eğitim",
  "Yıldız Okulları",
  "Adım Akademi",
  "Eğitim Vakfı",
];

export default function TrustedBy() {
  return (
    <div className="relative z-10 w-full px-6">
      <div className="mx-auto max-w-5xl  px-5 py-6  sm:px-8 sm:py-7">
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-white/15 sm:w-12" />
          <p className="text-center text-[10px] font-semibold  tracking-[0.28em] text-brand-tertiary-100/80 sm:text-xs">
            Eğitim kurumlarının güvendiği marka
          </p>
          <span className="h-px w-8 bg-white/15 sm:w-12" />
        </div>

        <div
          role="list"
          aria-label="Güvenen eğitim kurumları"
          className="mt-6 grid grid-cols-2 items-center gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-6"
        >
          {trustedBy.map((name, index) => (
            <div
              role="listitem"
              key={name}
              className="group flex items-center justify-center gap-2 text-white/55 transition-colors duration-300 hover:text-white"
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 shrink-0 rotate-45 rounded-[2px] transition-colors duration-300 ${
                  index % 2 === 0
                    ? "bg-brand-secondary-150"
                    : "bg-brand-tertiary-100"
                } group-hover:bg-brand-secondary-150`}
              />
              <span className="whitespace-nowrap font-oswald text-sm font-semibold tracking-[0.06em] sm:text-base">
                {name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
