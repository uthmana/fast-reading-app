"use client";

import React from "react";
import {
  MdKeyboardArrowLeft,
  MdKeyboardArrowRight,
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
} from "react-icons/md";

const pageButton =
  "flex h-8 w-8 items-center justify-center rounded-lg border border-brand-tertiary-100 text-brand-primary-200 transition hover:bg-brand-tertiary-10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50";

export default function TablePagination({ table }: { table: any }) {
  const { pageIndex, pageSize } = table.getState().pagination;
  const total = table.getFilteredRowModel().rows.length;
  const pageCount = Math.max(table.getPageCount(), 1);
  const from = total ? pageIndex * pageSize + 1 : 0;
  const to = Math.min((pageIndex + 1) * pageSize, total);

  return (
    <nav
      aria-label="Sayfalama"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-tertiary-50 px-4 py-3 text-sm text-gray-600"
    >
      <p className="tabular-nums">
        <span className="font-semibold text-brand-primary-200">
          {from}–{to}
        </span>{" "}
        / {total} kayıt
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2">
          <span className="whitespace-nowrap">Sayfa başına</span>
          <select
            className="h-8 rounded-lg border border-brand-tertiary-100 bg-white px-2 text-sm text-brand-primary-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50"
            value={pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
          >
            {[10, 20, 30, 40, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="İlk sayfa"
            className={pageButton}
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <MdKeyboardDoubleArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Önceki sayfa"
            className={pageButton}
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <MdKeyboardArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <label className="mx-1 flex items-center gap-1.5 whitespace-nowrap tabular-nums">
            <span className="sr-only">Sayfa numarası</span>
            <input
              key={pageIndex}
              type="number"
              min={1}
              max={pageCount}
              defaultValue={pageIndex + 1}
              onChange={(e) => {
                const page = e.target.value ? Number(e.target.value) - 1 : 0;
                table.setPageIndex(Math.min(Math.max(page, 0), pageCount - 1));
              }}
              className="h-8 w-12 rounded-lg border border-brand-tertiary-100 bg-white px-1 text-center text-sm text-brand-primary-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50"
            />
            <span>/ {pageCount}</span>
          </label>

          <button
            type="button"
            aria-label="Sonraki sayfa"
            className={pageButton}
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <MdKeyboardArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Son sayfa"
            className={pageButton}
            onClick={() => table.setPageIndex(pageCount - 1)}
            disabled={!table.getCanNextPage()}
          >
            <MdKeyboardDoubleArrowRight
              className="h-5 w-5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </nav>
  );
}
