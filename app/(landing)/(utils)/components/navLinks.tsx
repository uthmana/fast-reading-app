"use client";

import Link from "next/link";
import { routes } from "../constants/routes";
import { Dropdown } from "./dropDown";

type NavLinksProps = {
  mobile?: boolean;
  onClick?: () => void;
};

export default function NavLinks({ mobile, onClick }: NavLinksProps) {
  const linkBase = mobile
    ? "block text-base font-medium tracking-1 transition hover:text-brand-secondary-150"
    : "text-base font-roboto font-medium tracking-[0.8px] transition hover:text-brand-secondary-150";

  const dropdownWrapper = mobile ? "space-y-2" : "relative group";

  // Desktop: anchored to the trigger's right edge so it opens toward the
  // left, like the "Giriş" menu. The outer layer's top padding is a hover
  // bridge, so moving the pointer from the trigger to the menu keeps it open.
  const dropdownMenu = mobile
    ? "pl-4 space-y-2"
    : `
    absolute right-0 top-full z-50 pt-2
    origin-top-right transition duration-150
    invisible pointer-events-none scale-95 opacity-0
    group-hover:visible group-hover:pointer-events-auto group-hover:scale-100 group-hover:opacity-100
    group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:scale-100 group-focus-within:opacity-100
  `;
  const dropdownPanel =
    "w-64 rounded-2xl bg-white p-2 text-brand-primary-200 shadow-[0_20px_50px_-15px_rgba(11,37,69,0.45)] ring-1 ring-brand-primary-100/10";
  const dropdownItem = mobile
    ? linkBase
    : "block rounded-xl px-3 py-2.5 font-medium transition hover:bg-brand-tertiary-10 focus:bg-brand-tertiary-10 focus:outline-none";

  return (
    <>
      {routes.map((item) =>
        item.children ? (
          <Dropdown
            key={item.label}
            item={item}
            mobile={mobile}
            onClick={onClick}
            linkBase={linkBase}
            dropdownWrapper={dropdownWrapper}
            dropdownMenu={dropdownMenu}
            dropdownPanel={mobile ? undefined : dropdownPanel}
            dropdownItem={dropdownItem}
          />
        ) : (
          <Link
            key={item.label}
            href={item.href!}
            onClick={onClick}
            className={linkBase}
          >
            {item.label}
          </Link>
        ),
      )}
    </>
  );
}
