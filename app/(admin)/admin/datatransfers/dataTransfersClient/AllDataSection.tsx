"use client";

import { useMemo, useState } from "react";
import { MdFileDownload, MdFileUpload, MdLibraryBooks } from "react-icons/md";
import saveAs from "file-saver";
import {
  DATA_TYPE_META,
  DataType,
} from "@/app/(admin)/admin/(utils)/lib/datatransfers/meta";
import Popup from "../../(utils)/components/popup/popup";
import {
  Results,
  Row,
  SheetData,
  buildAllWorkbook,
  errorMessage,
  formatCount,
  readSheets,
  requestTransfer,
} from "./excel";
import ImportDropzone from "./ImportDropzone";
import ImportResults from "./ImportResults";
import ConfirmImport from "./ConfirmImport";
import StatusMessage, { Spinner } from "./StatusMessage";
import { Op, IDLE } from "./types";
import {
  card,
  chip,
  iconTile,
  outlineButton,
  primaryButton,
  tableHead,
} from "./styles";

/** Every data type in one workbook, one sheet each, both ways. */
export default function AllDataSection() {
  const [exportOp, setExportOp] = useState<Op>(IDLE);

  const [file, setFile] = useState<File | null>(null);
  const [reading, setReading] = useState(false);
  const [sheets, setSheets] = useState<SheetData[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [importOp, setImportOp] = useState<Op>(IDLE);
  const [results, setResults] = useState<Results | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const importable = useMemo(
    () => sheets.filter((s) => DATA_TYPE_META[s.type].importable),
    [sheets],
  );
  const totalRows = importable.reduce((n, s) => n + s.rows.length, 0);
  const importing = importOp.status === "loading";

  const handleExport = async () => {
    setExportOp({ status: "loading", message: "" });
    try {
      const all = await requestTransfer<Partial<Record<DataType, Row[]>>>({
        query: "type=all",
      });
      const { blob, total, sheetCount } = buildAllWorkbook(all);
      if (sheetCount === 0) {
        throw new Error("Dışa aktarılacak veri bulunamadı.");
      }
      const today = new Date().toISOString().slice(0, 10);
      saveAs(blob, `tum-veriler-${today}.xlsx`);
      setExportOp({
        status: "success",
        message: `${formatCount(total)} kayıt, ${formatCount(sheetCount)} sayfa olarak indirildi.`,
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
    setSheets([]);
    setSkipped([]);
    setImportOp(IDLE);
    setResults(null);
  };

  const handleFile = async (picked: File) => {
    clear();
    setFile(picked);
    setReading(true);
    try {
      const read = await readSheets(picked);
      setSheets(read.sheets);
      setSkipped(read.skipped);
      if (read.sheets.length === 0) {
        setImportOp({
          status: "error",
          message:
            "Dosyada tanınan bir sayfa bulunamadı. Sayfa adları veri türü adlarıyla aynı olmalıdır.",
        });
      } else if (!read.sheets.some((s) => DATA_TYPE_META[s.type].importable)) {
        setImportOp({
          status: "error",
          message: "Dosyadaki sayfalar yalnızca dışa aktarılabilir.",
        });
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
    setConfirmOpen(false);
    setImportOp({ status: "loading", message: "" });
    setResults(null);
    try {
      const json = await requestTransfer<{ results: Results }>({
        body: {
          sheets: Object.fromEntries(importable.map((s) => [s.type, s.rows])),
        },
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
    <section
      aria-labelledby="all-data-title"
      className="flex min-w-0 flex-col gap-3"
    >
      {/* <div>
        <h2
          id="all-data-title"
          className="font-oswald text-xl text-brand-primary-200"
        >
          Tüm Veriler
        </h2>
        <p className="text-sm text-gray-500">
          Bütün veri türleri tek bir Excel dosyasında, her biri ayrı bir
          sayfada indirilir. Aynı dosya tekrar yüklenerek topluca içe
          aktarılabilir.
        </p>
      </div> */}

      <div className={card}>
        <div className="grid divide-y divide-brand-tertiary-100 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {/* Export */}
          <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-6">
            <div className="flex items-start gap-3">
              <span className={iconTile} aria-hidden="true">
                <MdLibraryBooks className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="font-oswald text-lg text-brand-primary-200">
                  Tümünü Dışa Aktar
                </h3>
                <p className="text-sm text-gray-500">
                  Tek Excel dosyası, her veri türü ayrı sayfada.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleExport}
              disabled={exportOp.status === "loading"}
              aria-busy={exportOp.status === "loading"}
              className={`${outlineButton} self-start`}
            >
              {exportOp.status === "loading" ? (
                <Spinner />
              ) : (
                <MdFileDownload className="h-5 w-5" aria-hidden="true" />
              )}
              {exportOp.status === "loading"
                ? "Hazırlanıyor..."
                : "Tümünü Excel olarak indir"}
            </button>
            {exportOp.status === "success" || exportOp.status === "error" ? (
              <StatusMessage variant={exportOp.status}>
                {exportOp.message}
              </StatusMessage>
            ) : null}
          </div>

          {/* Import */}
          <div className="flex min-w-0 flex-col gap-4 p-4 sm:p-6">
            <div className="flex items-start gap-3">
              <span className={iconTile} aria-hidden="true">
                <MdFileUpload className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="font-oswald text-lg text-brand-primary-200">
                  Tümünü İçe Aktar
                </h3>
                <p className="text-sm text-gray-500">
                  Çok sayfalı Excel dosyasını yükleyin.
                </p>
              </div>
            </div>

            <ImportDropzone
              file={file}
              onFile={handleFile}
              onClear={clear}
              onInvalid={(message) => setImportOp({ status: "error", message })}
              disabled={reading || importing}
            />

            {sheets.length || skipped.length ? (
              <div className="overflow-x-auto rounded-lg border border-brand-tertiary-100">
                <table className="w-full text-sm">
                  <caption className="sr-only">
                    Dosyada bulunan sayfalar
                  </caption>
                  <thead className={tableHead}>
                    <tr>
                      <th
                        scope="col"
                        className="px-4 py-2.5 text-left font-semibold"
                      >
                        Sayfa
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-2.5 text-right font-semibold"
                      >
                        Satır
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-2.5 text-right font-semibold"
                      >
                        Durum
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-tertiary-50 text-gray-700">
                    {sheets.map((s) => {
                      const ok = DATA_TYPE_META[s.type].importable;
                      return (
                        <tr key={s.type}>
                          <th
                            scope="row"
                            className="px-4 py-2 text-left font-medium"
                          >
                            {DATA_TYPE_META[s.type].label}
                          </th>
                          <td className="px-4 py-2 text-right tabular-nums">
                            {formatCount(s.rows.length)}
                          </td>
                          <td className="px-4 py-2 text-right">
                            <span
                              className={`${chip} ${
                                ok
                                  ? "bg-green-50 text-green-700"
                                  : "bg-gray-100 text-gray-500"
                              }`}
                            >
                              {ok
                                ? "İçe aktarılacak"
                                : "Yalnızca dışa aktarılır"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {skipped.map((name) => (
                      <tr key={`skipped-${name}`} className="text-gray-400">
                        <th
                          scope="row"
                          className="break-all px-4 py-2 text-left font-medium"
                        >
                          {name}
                        </th>
                        <td className="px-4 py-2 text-right">—</td>
                        <td className="px-4 py-2 text-right">
                          <span className={`${chip} bg-gray-100 text-gray-500`}>
                            Tanınmadı, atlanacak
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={!importable.length || reading || importing}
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
                  : "Tümünü İçe Aktar"}
            </button>

            {importOp.status === "error" ? (
              <StatusMessage variant="error">{importOp.message}</StatusMessage>
            ) : null}
          </div>
        </div>

        {results ? (
          <div className="border-t border-brand-tertiary-100 p-4 sm:p-6">
            <ImportResults results={results} />
          </div>
        ) : null}
      </div>

      <Popup
        show={confirmOpen}
        title="Tümünü İçe Aktar"
        subtitle={file?.name}
        onClose={() => setConfirmOpen(false)}
        size="sm"
      >
        <ConfirmImport
          sheetCount={importable.length}
          totalRows={totalRows}
          onConfirm={handleImport}
          onCancel={() => setConfirmOpen(false)}
        />
      </Popup>
    </section>
  );
}
