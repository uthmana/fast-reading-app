import React from "react";
import routes from "../../constants/routes";

/**
 * Page header for admin pages: a small trail ("Kurs Yönetimi › Öğrenciler")
 * on child pages, the page name as the page's only `h1`, and the route's
 * optional description.
 */
export default function Breadcrumb({ pathname }: { pathname: string }) {
  const group = routes.find((r) =>
    r.children?.some((c) => c.path === pathname),
  );
  const child = group?.children?.find((c) => c.path === pathname);
  const route = group ?? routes.find((r) => r.path === pathname);
  if (!route) return null;

  return (
    <div className="mb-6">
      {child ? (
        <nav aria-label="Konum" className="mb-1 text-sm text-gray-500">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>{route.name}</li>
            <li
              aria-current="page"
              className="font-medium text-brand-primary-100"
            >
              <span aria-hidden="true" className="mr-1.5 text-gray-400">
                ›
              </span>
              {child.name}
            </li>
          </ol>
        </nav>
      ) : null}
      <h1 className="font-oswald text-2xl text-brand-primary-200">
        {child?.name ?? route.name}
      </h1>
      {route.description ? (
        <p className="mt-1 text-sm text-gray-500">{route.description}</p>
      ) : null}
    </div>
  );
}
