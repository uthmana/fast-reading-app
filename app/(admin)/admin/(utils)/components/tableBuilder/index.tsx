"use client";
import React, { useMemo, useState } from "react";
import {
  MdModeEdit,
  MdOutlineDelete,
  MdAdd,
  MdFileDownload,
  MdChecklist,
  MdSettings,
  MdMenu,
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
import { columnsData, ColumnsKey } from "./columnsData";
import Link from "next/link";
import Button from "../formBuilder/button/button";
import Search from "../search/search";
import Dropdown from "../dropdown/dropdown";

import {
  exportToExcel,
  formatDateTime,
  formatNumberLocale,
} from "../../helpers";
import { TableCellSkeleton } from "../skeletons/skeleton";
import Icon from "../icons/Icon";
import UserInfo from "../userInfo/UserInfo";
import { studyGroupOptions } from "../../constants/constant";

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
      className="w-4 h-4 cursor-pointer accent-blue-500"
      onClick={(e) => e.stopPropagation()}
      {...rest}
    />
  );
}

function SortIcon({ dir }: { dir: false | "asc" | "desc" }) {
  if (dir === "asc") return <MdArrowUpward className="w-4 h-4 text-blue-500" />;
  if (dir === "desc")
    return <MdArrowDownward className="w-4 h-4 text-blue-500" />;
  return <MdUnfoldMore className="w-4 h-4 text-gray-400" />;
}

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
  const columnData = columnsData[columnKey as ColumnsKey];
  if (!columnData || !columnData.length) return null;
  let defaultData = tableData;
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [rowSelection, setRowSelection] = React.useState({});

  const columnHelper = createColumnHelper<any>();

  const renderValue = (
    item: { type: string; lengthName: string; link: string; objectMap?: any },
    info: any,
  ) => {
    const { type, lengthName, link, objectMap } = item;
    const value = info.getValue();
    const id = info.row.original.id;
    if (type === "date") {
      return formatDateTime(value);
    }
    if (type === "fullDate") {
      return formatDateTime(value, true);
    }
    if (type === "boolean") {
      return (
        <span
          className={`px-2 py-1 whitespace-nowrap rounded-full text-xs font-semibold ${
            value
              ? "bg-green-100 text-green-700"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {objectMap ? objectMap[value] : value ? "Aktif" : "Pasif"}
        </span>
      );
    }
    if (type === "subscriber") {
      return value?.credit;
    }
    if (type === "currency") {
      return formatNumberLocale(value);
    }
    if (type === "length") {
      return (
        <Link
          className="text-blue-600 hover:underline"
          href={`${link}${id}`}
        >{`${lengthName} (${value.length})`}</Link>
      );
    }
    if (type === "category") {
      return value.title;
    }
    if (type === "json") {
      return (
        <Button
          className="!p-1 !max-w-fit !bg-black/0 !text-black border hover:!bg-blue-500 hover:!text-white"
          text=""
          onClick={() => onAction("quiz", info)}
          icon={<MdChecklist className="w-6 h-6" />}
        />
      );
    }
    if (type === "exercisesJson") {
      return (
        <Button
          className="!p-1 !max-w-fit !bg-black/0 !text-black border hover:!bg-blue-500 hover:!text-white"
          text=""
          onClick={() => onAction("exercises", info)}
          icon={<MdChecklist className="w-6 h-6" />}
        />
      );
    }
    if (type === "html") {
      return (
        <span
          className="w-full block text-md space-y-1"
          dangerouslySetInnerHTML={{ __html: value }}
        />
      );
    }
    if (type === "list") {
      return value
        ?.map(
          (list: any) =>
            studyGroupOptions.find((item) => item.value === list.group)?.name,
        )
        ?.join(", ");
    }
    if (type === "studyGroup") {
      if (!Array.isArray(value)) {
        return studyGroupOptions.find((item) => item.value === value)?.name;
      }

      const groups = value.map(
        (item: { studyGroup: string }) => item.studyGroup,
      );

      return studyGroupOptions
        .filter((item) => groups.includes(item.value))
        .map((item) => item.name)
        .join(", ");
    }
    if (type === "userInfo") {
      return <UserInfo userInfo={info.row.original} />;
    }
    if (objectMap) {
      return objectMap[value] || value;
    }

    return value;
  };

  const columns = useMemo(() => {
    const col: any = [];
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
            />
          ),
          cell: ({ row }) => (
            <IndeterminateCheckbox
              checked={row.getIsSelected()}
              disabled={!row.getCanSelect()}
              onChange={row.getToggleSelectedHandler()}
            />
          ),
        }),
      );
    }
    columnData.map((item: any) => {
      let temp: any = columnHelper.accessor(item.id, {
        header: () => (
          <p className="font-bold px-1 text-black whitespace-nowrap">
            {item.name}
            {item.totalCount ? ` ${"("}${tableData?.length}${")"}` : null}
          </p>
        ),
        cell: (info) => (
          <p
            className="line-clamp-4 px-1 flex items-center min-h-8"
            title={renderValue(item.type, info)?.toString()}
          >
            {renderValue(item, info)}
          </p>
        ),
      });
      col.push(temp);
    });

    if (showEditColumn) {
      col.push(
        columnHelper.display({
          header: () => (
            <p className="font-bold text-black">
              {"("}
              {tableData?.length}
              {")"}
            </p>
          ),
          id: "edit",
          cell: (info) => (
            <Dropdown
              key={info?.row.id}
              button={
                <MdSettings className="w-6 h-6 cursor-pointer text-gray-600" />
              }
              classNames={"absolute py-2 z-[1] top-8 w-max border bg-white"}
            >
              <div className="flex border min-w-14 shadow rounded-lg gap-2 absolute top-0 right-[-20px] px-3  bg-white">
                <ul className="w-full pt-1">
                  {additionalActions?.map((item: any) => {
                    return (
                      <li
                        key={item.actionName}
                        className="py-1 w-full border-b"
                      >
                        <button
                          className="flex whitespace-nowrap w-full gap-2 hover:text-blue-500"
                          onClick={() => onAction(item.action, info)}
                        >
                          <Icon name={item.icon} className="w-5 h-5" />
                          {item.actionName}
                        </button>
                      </li>
                    );
                  })}

                  {showEditRow ? (
                    <li className="py-1 border-b w-full">
                      <button
                        className="flex h-full gap-2 hover:text-blue-500"
                        onClick={() => onAction("edit", info)}
                      >
                        <MdModeEdit className="w-5 h-5 " /> Düzenle
                      </button>
                    </li>
                  ) : null}
                  {showDeleteRow ? (
                    <li className="py-1 w-full">
                      <button
                        className="flex w-full gap-2 hover:text-red-500"
                        onClick={() => onAction("delete", info)}
                      >
                        <MdOutlineDelete className="w-5 h-5 " />
                        Sil
                      </button>
                    </li>
                  ) : null}
                </ul>
              </div>
            </Dropdown>
          ),
        }),
      );
    }

    return col;
  }, []);

  const [data, setData] = useState(() => [...defaultData]);
  const table = useReactTable({
    data,
    columns,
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
  const selectedRows = enableBulkDelete
    ? table.getSelectedRowModel().rows
    : [];

  return (
    <div className={`w-full ${className}`}>
      {showHeader ? (
        <header className="w-full relative mb-7 flex flex-wrap items-center justify-between gap-4">
          {showSearchbar ? (
            <div className="text-md w-full border-b lg:w-[40%] font-medium">
              <Search
                className="w-full"
                onSubmit={(val) => setGlobalFilter(val)}
                onChange={(val) => setGlobalFilter(val)}
              />
            </div>
          ) : null}

          <div className="flex gap-2">
            {selectedRows.length > 0 ? (
              <Button
                text={`SEÇİLENLERİ SİL (${selectedRows.length})`}
                className="!w-max px-4 h-[38px] font-bold mb-3 !bg-red-500 hover:!bg-red-600"
                onClick={() =>
                  onAction("bulkDelete", {
                    rows: selectedRows.map((row) => row.original),
                  })
                }
                icon={<MdOutlineDelete className="ml-1 h-5 w-5" />}
              />
            ) : null}
            {showAddButton ? (
              <Button
                text="EKLE"
                className="!w-[140px] h-[38px] font-bold mb-3"
                onClick={() => onAction("add")}
                icon={<MdAdd className="ml-1 h-6 w-6" />}
              />
            ) : null}
          </div>
        </header>
      ) : null}

      <div className="lg:w-full h-full px-5 w-full sm:overflow-auto pt-5 border bg-white rounded-lg">
        <div className="flex justify-between mb-2">
          {title ? <h2 className="text-lg font-semibold">{title}</h2> : null}
          <Dropdown
            button={
              <MdMenu className="w-5 h-5 cursor-pointer text-gray-400 hover:text-gray-600" />
            }
            classNames={"absolute py-2 z-[1] top-7 w-max border bg-white"}
          >
            <div className="flex border min-w-20 shadow rounded-md gap-2 absolute top-0 left-[0px] bg-white">
              <ul className="w-full">
                <li className="py-1 border-b w-full">
                  <Button
                    text="Excel"
                    className={`hover:!bg-blue-400  hover:!text-white text-sm !bg-black/0 border-b h-full !text-black -w-full ${
                      title ? "ml-auto" : ""
                    }`}
                    onClick={() => exportToExcel(data, `liste.xlsx`)}
                    icon={<MdFileDownload className="w-4 h-4" />}
                  />
                </li>
              </ul>
            </div>
          </Dropdown>
        </div>

        <div className="w-full overflow-x-auto min-h-[220px]">
          <table className="w-full mb-10 h-full">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="border-b border-gray-400 text-sm"
                >
                  {headerGroup.headers.map((header, idx) => {
                    const canSort = header.column.getCanSort();
                    return (
                      <th
                        key={header.id + idx}
                        colSpan={header.colSpan}
                        onClick={
                          canSort
                            ? header.column.getToggleSortingHandler()
                            : undefined
                        }
                        className={`${
                          canSort ? "cursor-pointer select-none" : ""
                        } px-1 text-start text-xs whitespace-nowrap py-2`}
                      >
                        <div className="flex items-center gap-1">
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          {canSort ? (
                            <SortIcon dir={header.column.getIsSorted()} />
                          ) : null}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {isLoading ? (
                <TableCellSkeleton
                  columnLength={columnData.length + (enableBulkDelete ? 1 : 0)}
                />
              ) : null}
              {!isLoading &&
                table
                  .getRowModel()
                  .rows.slice()
                  .map((row) => {
                    return (
                      <tr
                        key={row.id}
                        className="border-b text-sm hover:bg-gray-200"
                      >
                        {row.getVisibleCells().map((cell, indx) => {
                          return (
                            <td key={cell.id + indx} className="py-1 pr-2">
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext(),
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
            </tbody>
          </table>
          {!isLoading && data.length === 0 ? <TableEmpty /> : null}
          {showPagination ? <TablePagination table={table} /> : null}
        </div>
      </div>
    </div>
  );
}

export default TableBuilder;
