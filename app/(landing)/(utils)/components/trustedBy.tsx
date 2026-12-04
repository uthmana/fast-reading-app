import Image from "next/image";
import { partners } from "../constants/landingContent";

export default function TrustedBy() {
  if (partners.length === 0) return null;

  return (
    <div className="relative z-10 mb-12 w-full px-6 sm:mb-16">
      <div className="mx-auto max-w-5xl px-5 py-6 sm:px-8 sm:py-7">
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-white/25 sm:w-12" />
          <p className="text-center text-xs font-semibold tracking-[0.2em] text-brand-tertiary-50 sm:text-sm">
            Bizi tercih eden kurumlar
          </p>
          <span className="h-px w-8 bg-white/25 sm:w-12" />
        </div>

        <ul
          aria-label="Bizi tercih eden kurumlar"
          className="mt-6 grid grid-cols-2 items-center gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-6"
        >
          {partners.map((partner) => {
            const content = partner.logo ? (
              <Image
                src={partner.logo}
                alt={partner.name}
                width={140}
                height={48}
                className="h-10 w-auto object-contain opacity-70 brightness-0 invert transition duration-300 group-hover:opacity-100"
              />
            ) : (
              <span className="whitespace-nowrap font-oswald text-sm font-semibold tracking-[0.06em] sm:text-base">
                {partner.name}
              </span>
            );

            return (
              <li
                key={partner.name}
                className="group flex items-center justify-center text-white/75 transition-colors duration-300 hover:text-white"
              >
                {partner.url ? (
                  <a
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={partner.name}
                  >
                    {content}
                  </a>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
