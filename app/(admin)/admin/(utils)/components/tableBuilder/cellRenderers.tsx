import React, { ReactNode } from "react";
import Link from "next/link";
import { MdChecklist } from "react-icons/md";
import type { CellContext } from "@tanstack/react-table";
import { formatDateTime, formatNumberLocale } from "../../helpers";
import { studyGroupOptions } from "../../constants/constant";
import UserInfo from "../userInfo/UserInfo";
import { percentColor } from "@/app/(ogrenci)/ogrenci/(utils)/components/testResults/resultParts";
import type { ColumnType, TableColumn } from "./columnsData";

export type TableCellContext = CellContext<any, unknown>;
export type TableAction = (action: string, info?: any) => void;

/** Passed to TanStack as `meta`, so memoised columns always see the latest props. */
export type TableMeta = {
  onAction: TableAction;
  additionalActions: { action: string; actionName: string; icon: string }[];
};

type Renderer = (
  value: any,
  column: TableColumn,
  info: TableCellContext,
  onAction: TableAction,
) => ReactNode;

/** Light-blue chip, e.g. a study group. */
function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="whitespace-nowrap rounded-full bg-brand-tertiary-50 px-2 py-0.5 text-xs font-semibold text-brand-primary-100">
      {children}
    </span>
  );
}

/** Small square icon button used inside cells (article test). */
function CellIconButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand-tertiary-100 text-brand-primary-100 transition hover:bg-brand-primary-100 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50"
    >
      <MdChecklist className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}

function StatusBadge({ on, label }: { on: boolean; label: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        on ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          on ? "bg-emerald-500" : "bg-amber-500"
        }`}
      />
      {label}
    </span>
  );
}

function ProgressCell({ value }: { value: unknown }) {
  const pct = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  return (
    <span className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="h-1.5 w-16 overflow-hidden rounded-full bg-brand-tertiary-50"
      >
        <span
          className="block h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: percentColor(pct) }}
        />
      </span>
      <span className="font-semibold tabular-nums text-brand-primary-200">
        %{pct}
      </span>
    </span>
  );
}

/**
 * Study group names in `studyGroupOptions` order. Accepts one enum value or
 * a relation list: articles relate as { studyGroup }, words as { group }.
 */
function studyGroupNames(value: unknown) {
  const groups = new Set(
    Array.isArray(value)
      ? value.map((g) => g?.studyGroup ?? g?.group)
      : [value],
  );
  return studyGroupOptions
    .filter((option) => groups.has(option.value))
    .map((option) => option.name);
}

/** One renderer per column `type`; types without one render the raw value. */
const RENDERERS: Partial<Record<ColumnType, Renderer>> = {
  date: (value) => formatDateTime(value),
  fullDate: (value) => formatDateTime(value, true),
  boolean: (value, column) => (
    <StatusBadge
      on={Boolean(value)}
      label={
        column.objectMap
          ? column.objectMap[String(value)]
          : value
            ? "Aktif"
            : "Pasif"
      }
    />
  ),
  subscriber: (value) => value?.credit,
  currency: (value) => formatNumberLocale(value),
  // A count, or an array whose length is shown.
  length: (value, column, info) => (
    <Link
      className="font-semibold text-brand-primary-100 hover:underline"
      href={`${column.link}${info.row.original.id}`}
    >{`${column.lengthName} (${typeof value === "number" ? value : (value?.length ?? 0)})`}</Link>
  ),
  category: (value) => value?.title,
  json: (_value, _column, info, onAction) => (
    <CellIconButton label="Test" onClick={() => onAction("quiz", info)} />
  ),
  progress: (value) => <ProgressCell value={value} />,
  studyGroup: (value) => {
    const names = studyGroupNames(value);
    if (!names.length) return null;
    return (
      <span className="flex flex-wrap gap-1">
        {names.map((name) => (
          <Chip key={name}>{name}</Chip>
        ))}
      </span>
    );
  },
  userInfo: (_value, _column, info) => (
    <UserInfo userInfo={info.row.original} />
  ),
};

export function renderCell(
  column: TableColumn,
  info: TableCellContext,
  onAction: TableAction,
): ReactNode {
  const value: any = info.getValue();
  const render = RENDERERS[column.type];
  if (render) return render(value, column, info, onAction);
  if (column.objectMap) return column.objectMap[String(value)] ?? value;
  return value;
}

/** Native tooltip with the full text for plain string/number cells. */
export function cellTitle(column: TableColumn, value: unknown) {
  if (column.type === "userInfo") return undefined;
  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : undefined;
}

/**
 * Plain text for a cell, for the Excel export: the same value the table
 * shows, without markup. `json` (action buttons) has no text.
 */
export function cellText(
  column: TableColumn,
  value: any,
  row: any,
): string | number | null {
  switch (column.type) {
    case "date":
      return formatDateTime(value);
    case "fullDate":
      return formatDateTime(value, true);
    case "boolean":
      return column.objectMap
        ? (column.objectMap[String(value)] ?? null)
        : value
          ? "Aktif"
          : "Pasif";
    case "subscriber":
      return value?.credit ?? null;
    case "length":
      return typeof value === "number" ? value : (value?.length ?? 0);
    case "category":
      return value?.title ?? null;
    case "json":
      return null;
    case "progress":
      return `%${Math.max(0, Math.min(100, Math.round(Number(value) || 0)))}`;
    case "studyGroup":
      return studyGroupNames(value).join(", ") || null;
    case "userInfo":
      return row?.name ?? null;
    default:
      if (column.objectMap) return column.objectMap[String(value)] ?? value ?? null;
      return typeof value === "string" || typeof value === "number"
        ? value
        : null;
  }
}

/** Columns that go into the Excel export (not the action-only ones). */
export const exportableColumns = (columns: readonly TableColumn[]) =>
  columns.filter((column) => column.type !== "json");
