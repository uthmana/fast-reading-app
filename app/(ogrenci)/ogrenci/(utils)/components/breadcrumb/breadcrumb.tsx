import Link from "next/link";
import React from "react";
import { MdChevronRight } from "react-icons/md";

type Crumb = { name?: string; link?: string };

/** Page title (the page's only h1) and the trail to the current page. */
export default function Breadcrumb({ menuItem }: { menuItem?: Crumb[] }) {
  if (menuItem === undefined) return null;

  return (
    <div className="mb-4 flex min-h-[46px] w-full flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-brand-tertiary-100 px-6 py-2 lg:min-h-[56px]">
      <h1 className="whitespace-nowrap font-oswald text-base font-normal text-brand-primary-200 lg:text-2xl">
        {menuItem[0]?.name}
      </h1>

      <nav aria-label="Breadcrumb" className="min-w-0 overflow-x-auto">
        <ol className="flex items-center gap-1 text-sm">
          {menuItem.map((item, idx) => {
            const isLast = idx === menuItem.length - 1;
            return (
              <li
                key={item?.link ?? idx}
                className="flex items-center gap-1 whitespace-nowrap"
              >
                {idx > 0 ? (
                  <MdChevronRight
                    className="h-4 w-4 shrink-0 text-brand-primary-50"
                    aria-hidden="true"
                  />
                ) : null}
                {isLast || !item?.link ? (
                  <span
                    aria-current={isLast ? "page" : undefined}
                    className="text-gray-500"
                  >
                    {item?.name}
                  </span>
                ) : (
                  <Link
                    href={item.link}
                    className="rounded font-medium text-brand-primary-100 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50"
                  >
                    {item?.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
