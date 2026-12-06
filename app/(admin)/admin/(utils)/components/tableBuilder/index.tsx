"use client";
import React, { useMemo, useState } from "react";
import {
  MdModeEdit,
  MdOutlineDelete,
  MdAdd,
  MdFileDownload,
  MdMoreVert,
  MdUnfoldMore,
  MdArrowUpward,
  MdArrowDownward,
} from "react-icons/md";

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";

import TablePagination from "./tablePagination";
import TableEmpty from "./tableEmpty";
import { columnsData, ColumnsKey, TableColumn } from "./columnsData";
import { cellTitle, renderCell, TableMeta } from "./cellRenderers";
import Search from "../search/search";
import Dropdown from "../dropdown/dropdown";

import { exportToExcel } from "../../helpers";
import { TableCellSkeleton } from "../skeletons/skeleton";
import Icon from "../icons/Icon";

function IndeterminateCheckbox({
  indeterminate = false,
  ...rest
}: { indeterminate?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = !rest.checked && indeterminate;
  }, [indeterminate, rest.checked]);
  return (
    <input
      type="checkbox"
      ref={ref}
      className="h-4 w-4 cursor-pointer rounded accent-brand-primary-100"
      onClick={(e) => e.stopPropagation()}
      {...rest}
    />
  );
}

function SortIcon({ dir }: { dir: false | "asc" | "desc" }) {
  if (dir === "asc")
    return <MdArrowUpward className="h-4 w-4 text-brand-primary-100" />;
  if (dir === "desc")
    return <MdArrowDownward className="h-4 w-4 text-brand-primary-100" />;
  return <MdUnfoldMore className="h-4 w-4 text-gray-300" />;
}

const columnHelper = createColumnHelper<any>();
const EMPTY_ROWS: any[] = [];

const toolbarButton =
  "inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2";

function TableBuilder({
  tableData,
  onAction,
  showAddButton = true,
  showEditColumn = true,
  showPagination = true,
  showSearchbar = true,
  showHeader = true,
  showEditRow = true,
  showDeleteRow = true,
  title = "",
  columnKey,
  isLoading = false,
  className = "",
  additionalActions = [],
  enableBulkDelete = false,
}: any) {
  const columnData: readonly TableColumn[] | undefined =
    columnsData[columnKey as ColumnsKey];
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [rowSelection, setRowSelection] = React.useState({});

  // Built once per table shape. Anything that changes between renders
  // (onAction, additionalActions) is read from `table.options.meta` inside
  // the cells, so memoised columns never call a stale handler.
  const columns = useMemo(() => {
    const col: any[] = [];
    if (enableBulkDelete) {
      col.push(
        columnHelper.display({
          id: "select",
          enableSorting: false,
          header: ({ table }) => (
            <IndeterminateCheckbox
              checked={table.getIsAllPageRowsSelected()}
              indeterminate={table.getIsSomePageRowsSelected()}
              onChange={table.getToggleAllPageRowsSelectedHandler()}
              title="Sayfadakileri seç"
              aria-label="Sayfadakileri seç"
            />
          ),
          cell: ({ row }) => (
            <IndeterminateCheckbox
              checked={row.getIsSelected()}
              disabled={!row.getCanSelect()}
              onChange={row.getToggleSelectedHandler()}
              aria-label="Satırı seç"
            />
          ),
        }),
      );
    }
    for (const column of columnData ?? []) {
      col.push(
        columnHelper.accessor(column.id, {
          header: ({ table }) => (
            <span className="whitespace-nowrap">
              {column.name}
              {column.totalCount
                ? ` (${table.getCoreRowModel().rows.length})`
                : null}
            </span>
          ),
          cell: (info) => {
            const { onAction } = info.table.options.meta as TableMeta;
            const content = renderCell(column, info, onAction);
            return (
              <div
                className={`flex min-h-8 items-center ${
                  column.nowrap ? "max-w-[10rem]" : "line-clamp-4"
                }`}
                title={cellTitle(column, info.getValue())}
              >
                {column.nowrap ? (
                  <span className="truncate">{content}</span>
                ) : (
                  content
                )}
              </div>
            );
          },
        }),
      );
    }

    if (showEditColumn) {
      col.push(
        columnHelper.display({
          header: () => <span className="sr-only">İşlemler</span>,
          id: "edit",
          cell: (info) => {
            const { onAction, additionalActions } = info.table.options
              .meta as TableMeta;
            // Open the menu upwards on the last rows so the table's scroll
            // container doesn't clip it.
            const pageRows = info.table.getRowModel().rows;
            const pos = pageRows.findIndex((r) => r.id === info.row.id);
            const openUp = pageRows.length > 3 && pos >= pageRows.length - 2;
            return (
              <div className="flex justify-end">
                <Dropdown
                  key={info?.row.id}
                  button={
                    <span
                      title="İşlemler"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition hover:bg-brand-tertiary-50 hover:text-brand-primary-200"
                    >
                      <MdMoreVert className="h-5 w-5" aria-hidden="true" />
                      <span className="sr-only">İşlemler</span>
                    </span>
                  }
                  classNames={`right-0 w-max ${openUp ? "bottom-9" : "top-9"}`}
                >
                  <ul className="min-w-40 overflow-hidden rounded-lg border border-brand-tertiary-100 bg-white py-1 text-sm shadow-lg">
                    {additionalActions?.map((item: any) => (
                      <li key={item.actionName}>
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 whitespace-nowrap px-3 py-2 text-left text-gray-700 hover:bg-brand-tertiary-10 hover:text-brand-primary-100"
                          onClick={() => onAction(item.action, info)}
                        >
                          <Icon name={item.icon} className="h-5 w-5" />
                          {item.actionName}
                        </button>
                      </li>
                    ))}

                    {showEditRow ? (
                      <li>
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-gray-700 hover:bg-brand-tertiary-10 hover:text-brand-primary-100"
                          onClick={() => onAction("edit", info)}
                        >
                          <MdModeEdit className="h-5 w-5" aria-hidden="true" />
                          Düzenle
                        </button>
                      </li>
                    ) : null}
                    {showDeleteRow ? (
                      <li className="mt-1 border-t border-brand-tertiary-50 pt-1">
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-red-600 hover:bg-red-50"
                          onClick={() => onAction("delete", info)}
                        >
                          <MdOutlineDelete
                            className="h-5 w-5"
                            aria-hidden="true"
                          />
                          Sil
                        </button>
                      </li>
                    ) : null}
                  </ul>
                </Dropdown>
              </div>
            );
          },
        }),
      );
    }

    return col;
  }, [
    columnData,
    enableBulkDelete,
    showEditColumn,
    showEditRow,
    showDeleteRow,
  ]);

  // Follow the parent's rows, so a delete or a `router.refresh()` updates
  // the table without remounting it. A stable empty array keeps TanStack
  // from recomputing when there is no data.
  const data = useMemo(() => tableData ?? EMPTY_ROWS, [tableData]);
  // Drop the selection when the rows change (e.g. after a bulk delete).
  const [prevData, setPrevData] = useState(data);
  if (prevData !== data) {
    setPrevData(data);
    setRowSelection({});
  }
  const meta: TableMeta = { onAction, additionalActions };
  const table = useReactTable({
    data,
    columns,
    meta,
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
    state: {
      sorting,
      globalFilter,
      rowSelection,
    },
    enableRowSelection: enableBulkDelete,
    onRowSelectionChange: setRowSelection,
    getRowId: (row: any, index: number) => String(row?.id ?? index),
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });
  if (!columnData?.length) return null;

  const selectedRows = enableBulkDelete ? table.getSelectedRowModel().rows : [];
  const filteredCount = table.getFilteredRowModel().rows.length;

  return (
    <div
      className={`w-full overflow-hidden rounded-xl border border-brand-tertiary-100 bg-white shadow-sm ${className}`}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-tertiary-50 px-4 py-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
          {title ? (
            <h2 className="font-oswald text-lg text-brand-primary-200">
              {title}
            </h2>
          ) : null}
          {showHeader && showSearchbar ? (
            <div className="w-full rounded-lg border border-brand-tertiary-100 bg-brand-tertiary-10 transition focus-within:border-brand-primary-50 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-tertiary-50 sm:w-80 [&_form]:h-10">
              <Search
                className="w-full"
                onSubmit={(val) => setGlobalFilter(val)}
                onChange={(val) => setGlobalFilter(val)}
              />
            </div>
          ) : null}
          {showHeader && !isLoading ? (
            <span className="whitespace-nowrap rounded-full bg-brand-tertiary-50 px-2.5 py-1 text-xs font-semibold text-brand-primary-100">
              {filteredCount} kayıt
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedRows.length > 0 ? (
            <button
              type="button"
              className={`${toolbarButton} border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`}
              onClick={() =>
                onAction("bulkDelete", {
                  rows: selectedRows.map((row) => row.original),
                })
              }
            >
              <MdOutlineDelete className="h-5 w-5" aria-hidden="true" />
              Seçilenleri Sil ({selectedRows.length})
            </button>
          ) : null}
          <button
            type="button"
            className={`${toolbarButton} border border-brand-tertiary-100 bg-white text-brand-primary-200 hover:bg-brand-tertiary-10`}
            onClick={() => exportToExcel(data, `liste.xlsx`)}
          >
            <MdFileDownload className="h-5 w-5" aria-hidden="true" />
            Excel
          </button>
          {showHeader && showAddButton ? (
            <button
              type="button"
              className={`${toolbarButton} bg-brand-secondary-300 text-white shadow-sm hover:bg-brand-secondary-200`}
              onClick={() => onAction("add")}
            >
              <MdAdd className="h-5 w-5" aria-hidden="true" />
              Ekle
            </button>
          ) : null}
        </div>
      </div>

      {/* Table. `relative` makes this the containing block of absolutely
          positioned cell content (sr-only labels, menus); otherwise they
          escape the scroll clip and widen the page on mobile. */}
      <div className="relative min-h-[220px] w-full overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-tertiary-10 text-xs uppercase tracking-wide text-gray-500">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                className="border-b border-brand-tertiary-100"
              >
                {headerGroup.headers.map((header, idx) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id + idx}
                      colSpan={header.colSpan}
                      scope="col"
                      aria-sort={
                        sorted === "asc"
                          ? "ascending"
                          : sorted === "desc"
                            ? "descending"
                            : undefined
                      }
                      onClick={
                        canSort
                          ? header.column.getToggleSortingHandler()
                          : undefined
                      }
                      className={`${
                        canSort
                          ? "cursor-pointer select-none hover:text-brand-primary-200"
                          : ""
                      } whitespace-nowrap px-3 py-3 font-semibold first:pl-4 last:pr-4`}
                    >
                      <div className="flex items-center gap-1">
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        {canSort ? <SortIcon dir={sorted} /> : null}
                      </div>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-brand-tertiary-50">
            {isLoading ? (
              <TableCellSkeleton
                columnLength={columnData.length + (enableBulkDelete ? 1 : 0)}
              />
            ) : null}
            {!isLoading &&
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className={`text-gray-700 transition-colors hover:bg-brand-tertiary-10 ${
                    row.getIsSelected() ? "bg-brand-tertiary-10" : ""
                  }`}
                >
                  {row.getVisibleCells().map((cell, indx) => (
                    <td
                      key={cell.id + indx}
                      className="px-3 py-2 first:pl-4 last:pr-4"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
        {!isLoading && filteredCount === 0 ? (
          <TableEmpty
            text={
              data.length && globalFilter
                ? "Aramanızla eşleşen kayıt bulunamadı."
                : undefined
            }
          />
        ) : null}
      </div>

      {showPagination && filteredCount > 0 ? (
        <TablePagination table={table} />
      ) : null}
    </div>
  );
}

export default TableBuilder;
