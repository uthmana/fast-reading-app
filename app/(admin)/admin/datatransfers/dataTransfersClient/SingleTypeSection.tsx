"use client";

import { useState } from "react";
import { MdFileDownload, MdFileUpload } from "react-icons/md";
import {
  DATA_TYPES,
  DATA_TYPE_META,
  DataType,
} from "@/app/(admin)/admin/(utils)/lib/datatransfers/meta";
import { exportToExcel } from "../../(utils)/helpers";
import {
  Results,
  Row,
  errorMessage,
  formatCount,
  readFirstSheet,
  requestTransfer,
} from "./excel";
import ImportDropzone from "./ImportDropzone";
import ImportResults from "./ImportResults";
import FieldReference from "./FieldReference";
import StatusMessage, { Spinner } from "./StatusMessage";
import { TYPE_ICONS } from "./icons";
import { IDLE, Op } from "./types";
import {
  card,
  cardHeader,
  chip,
  iconTile,
  outlineButton,
  primaryButton,
  tableHead,
} from "./styles";

const PREVIEW_ROWS = 5;

const formatCell = (value: unknown) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? "");

/** First rows of the picked file; columns are the union of their keys. */
const Preview = ({ rows }: { rows: Row[] }) => {
  const sample = rows.slice(0, PREVIEW_ROWS);
  const columns = Array.from(new Set(sample.flatMap((r) => Object.keys(r))));
  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-brand-tertiary-100">
      <p className="border-b border-brand-tertiary-100 bg-brand-tertiary-10 px-4 py-2 text-xs font-semibold text-brand-primary-100">
        Önizleme (ilk {Math.min(PREVIEW_ROWS, rows.length)} / {formatCount(rows.length)} satır)
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className={tableHead}>
            <tr>
              {columns.map((c) => (
                <th
                  key={c}
                  scope="col"
                  className="whitespace-nowrap px-3 py-2 text-left font-mono font-semibold normal-case"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-tertiary-50 text-gray-700">
            {sample.map((row, i) => (
              <tr key={i}>
                {columns.map((c) => (
                  <td
                    key={c}
                    title={formatCell(row[c])}
                    className="max-w-[200px] truncate whitespace-nowrap px-3 py-2"
                  >
                    {formatCell(row[c])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/** Export / import panel for one data type. Keyed by type, so switching resets it. */
const TypeDetail = ({ type }: { type: DataType }) => {
  const meta = DATA_TYPE_META[type];
  const TypeIcon = TYPE_ICONS[type];

  const [exportOp, setExportOp] = useState<Op>(IDLE);
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [reading, setReading] = useState(false);
  const [importOp, setImportOp] = useState<Op>(IDLE);
  const [results, setResults] = useState<Results | null>(null);
  const importing = importOp.status === "loading";

  const handleExport = async () => {
    setExportOp({ status: "loading", message: "" });
    try {
      const data = await requestTransfer<Row[]>({ query: `type=${type}` });
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("Dışa aktarılacak veri bulunamadı.");
      }
      exportToExcel(data, meta.fileName);
      setExportOp({
        status: "success",
        message: `${formatCount(data.length)} kayıt indirildi.`,
      });
    } catch (err) {
      setExportOp({
        status: "error",
        message: errorMessage(err, "Dışa aktarma sırasında hata oluştu."),
      });
    }
  };

  const clear = () => {
    setFile(null);
    setRows(null);
    setImportOp(IDLE);
    setResults(null);
  };

  // Parsed once here; the import sends these rows.
  const handleFile = async (picked: File) => {
    clear();
    setFile(picked);
    setReading(true);
    try {
      const data = await readFirstSheet(picked);
      setRows(data);
      if (data.length === 0) {
        setImportOp({ status: "error", message: "Dosyada satır bulunamadı." });
      }
    } catch {
      setFile(null);
      setImportOp({
        status: "error",
        message: "Dosya okunamadı. Lütfen geçerli bir Excel dosyası seçin.",
      });
    } finally {
      setReading(false);
    }
  };

  const handleImport = async () => {
    if (!rows?.length) return;
    setImportOp({ status: "loading", message: "" });
    setResults(null);
    try {
      const json = await requestTransfer<{ results: Results }>({
        body: { type, data: rows },
      });
      setResults(json.results);
      setImportOp({ status: "success", message: "" });
    } catch (err) {
      setImportOp({
        status: "error",
        message: errorMessage(err, "İçe aktarma sırasında hata oluştu."),
      });
    }
  };

  return (
    <div className={card}>
      <div className={`${cardHeader} flex-wrap`}>
        <span className={iconTile} aria-hidden="true">
          <TypeIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-oswald text-xl text-brand-primary-200">
            {meta.label}
          </h3>
          <p className="font-mono text-xs text-gray-500">{meta.fileName}</p>
        </div>
        <span
          className={`${chip} ${
            meta.importable
              ? "bg-brand-tertiary-50 text-brand-primary-100"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          {meta.importable
            ? "İçe ve dışa aktarılabilir"
            : "Yalnızca dışa aktarılabilir"}
        </span>
      </div>

      <div className="divide-y divide-brand-tertiary-50">
        {/* Export */}
        <div className="flex flex-col gap-3 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h4 className="font-oswald text-lg text-brand-primary-200">
                Dışa Aktar
              </h4>
              <p className="text-sm text-gray-500">
                {meta.label} tablosundaki tüm kayıtlar Excel (.xlsx) olarak
                indirilir.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExport}
              disabled={exportOp.status === "loading"}
              aria-busy={exportOp.status === "loading"}
              className={outlineButton}
            >
              {exportOp.status === "loading" ? (
                <Spinner />
              ) : (
                <MdFileDownload className="h-5 w-5" aria-hidden="true" />
              )}
              {exportOp.status === "loading" ? "İndiriliyor..." : "Excel olarak indir"}
            </button>
          </div>
          {exportOp.status === "success" || exportOp.status === "error" ? (
            <StatusMessage variant={exportOp.status}>{exportOp.message}</StatusMessage>
          ) : null}
        </div>

        {/* Import */}
        <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-6">
          <h4 className="font-oswald text-lg text-brand-primary-200">
            İçe Aktar
          </h4>
          {meta.importable ? (
            <>
              <ImportDropzone
                file={file}
                onFile={handleFile}
                onClear={clear}
                onInvalid={(message) => setImportOp({ status: "error", message })}
                disabled={reading || importing}
              />
              {rows?.length ? <Preview rows={rows} /> : null}
              <button
                type="button"
                onClick={handleImport}
                disabled={!rows?.length || reading || importing}
                aria-busy={importing}
                className={`${primaryButton} self-start`}
              >
                {importing || reading ? (
                  <Spinner />
                ) : (
                  <MdFileUpload className="h-5 w-5" aria-hidden="true" />
                )}
                {importing
                  ? "İçe aktarılıyor..."
                  : reading
                    ? "Dosya okunuyor..."
                    : rows?.length
                      ? `${formatCount(rows.length)} satırı içe aktar`
                      : "İçe Aktar"}
              </button>
              {importOp.status === "error" ? (
                <StatusMessage variant="error">{importOp.message}</StatusMessage>
              ) : null}
              {results ? <ImportResults results={results} /> : null}
            </>
          ) : (
            <StatusMessage variant="info">
              {meta.label} yalnızca dışa aktarılabilir. Bu veri türü için içe
              aktarma yapılamaz.
            </StatusMessage>
          )}
        </div>

        <div className="p-4 sm:p-6">
          <FieldReference meta={meta} />
        </div>
      </div>
    </div>
  );
};

/** Type picker (chip row on mobile, rail from lg) + the selected type's panel. */
export default function SingleTypeSection() {
  const [active, setActive] = useState<DataType>("categories");

  return (
    <section
      aria-labelledby="single-type-title"
      className="flex min-w-0 flex-col gap-3"
    >
      <div>
        <h2
          id="single-type-title"
          className="font-oswald text-xl text-brand-primary-200"
        >
          Tek Veri Türü
        </h2>
        <p className="text-sm text-gray-500">
          Bir veri türünü ayrı bir Excel dosyası olarak indirin veya yükleyin.
        </p>
      </div>

      <div className="grid min-w-0 gap-4 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start">
        <nav
          aria-label="Veri türleri"
          className="min-w-0 rounded-xl border border-brand-tertiary-100 bg-white p-1.5 shadow-sm"
        >
          <ul className="relative flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {DATA_TYPES.map((t) => {
              const Icon = TYPE_ICONS[t];
              const isActive = t === active;
              const exportOnly = !DATA_TYPE_META[t].importable;
              return (
                <li key={t} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setActive(t)}
                    aria-current={isActive ? "true" : undefined}
                    className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary-50 ${
                      isActive
                        ? "bg-brand-tertiary-50 text-brand-primary-200"
                        : "text-gray-600 hover:bg-brand-tertiary-10 hover:text-brand-primary-200"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 shrink-0 ${isActive ? "text-brand-primary-150" : "text-gray-400"}`}
                      aria-hidden="true"
                    />
                    <span className="flex-1">{DATA_TYPE_META[t].label}</span>
                    {exportOnly ? (
                      <>
                        <MdFileDownload
                          className="h-4 w-4 shrink-0 text-gray-400"
                          aria-hidden="true"
                          title="Yalnızca dışa aktarılabilir"
                        />
                        <span className="sr-only">
                          (yalnızca dışa aktarılabilir)
                        </span>
                      </>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <TypeDetail key={active} type={active} />
      </div>
    </section>
  );
}
