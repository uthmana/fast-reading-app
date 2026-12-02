import * as XLSX from "xlsx";
import {
  DATA_TYPES,
  DATA_TYPE_META,
  DataType,
  ImportSummary,
} from "@/app/(admin)/admin/(utils)/lib/datatransfers/meta";

export type Row = Record<string, unknown>;
export type Results = Partial<Record<DataType, ImportSummary>>;
export type SheetData = { type: DataType; rows: Row[] };

const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export const isExcelFile = (file: File) => /\.xlsx?$/i.test(file.name);

/** Maps a sheet name (Turkish label or type key) to a data type. */
export const matchSheetToType = (name: string): DataType | null => {
  const n = name.trim().toLocaleLowerCase("tr");
  return (
    DATA_TYPES.find(
      (t) =>
        DATA_TYPE_META[t].label.toLocaleLowerCase("tr") === n ||
        t.toLowerCase() === n,
    ) ?? null
  );
};

const readWorkbook = async (file: File) => {
  const buffer = await file.arrayBuffer();
  // cellDates: Excel date cells arrive as Date objects (sent as ISO text)
  return XLSX.read(new Uint8Array(buffer), { type: "array", cellDates: true });
};

/** Rows of the workbook's first sheet. */
export const readFirstSheet = async (file: File): Promise<Row[]> => {
  const workbook = await readWorkbook(file);
  return XLSX.utils.sheet_to_json<Row>(
    workbook.Sheets[workbook.SheetNames[0]],
  );
};

/** Every sheet whose name matches a data type; the others are `skipped`. */
export const readSheets = async (file: File) => {
  const workbook = await readWorkbook(file);
  const sheets: SheetData[] = [];
  const skipped: string[] = [];
  for (const name of workbook.SheetNames) {
    const type = matchSheetToType(name);
    if (type) {
      sheets.push({
        type,
        rows: XLSX.utils.sheet_to_json<Row>(workbook.Sheets[name]),
      });
    } else {
      skipped.push(name);
    }
  }
  return { sheets, skipped };
};

/** One sheet per non-empty data type, named with its Turkish label. */
export const buildAllWorkbook = (all: Partial<Record<DataType, Row[]>>) => {
  const workbook = XLSX.utils.book_new();
  let total = 0;
  let sheetCount = 0;
  for (const t of DATA_TYPES) {
    const rows = all?.[t] ?? [];
    if (rows.length === 0) continue;
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(rows),
      DATA_TYPE_META[t].label,
    );
    total += rows.length;
    sheetCount++;
  }
  const out = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  return { blob: new Blob([out], { type: XLSX_MIME }), total, sheetCount };
};

/** Calls /api/datatransfers and throws the API's `error` text on failure. */
export const requestTransfer = async <T>(init?: {
  query?: string;
  body?: unknown;
}): Promise<T> => {
  const res = await fetch(
    `/api/datatransfers${init?.query ? `?${init.query}` : ""}`,
    init?.body === undefined
      ? undefined
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(init.body),
        },
  );
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.error || "İşlem sırasında bir hata oluştu.");
  }
  return json as T;
};

export const errorMessage = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

export const formatCount = (n: number) => n.toLocaleString("tr-TR");
