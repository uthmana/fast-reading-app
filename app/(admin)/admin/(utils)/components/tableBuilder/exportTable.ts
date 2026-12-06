import { exportToExcel } from "../../helpers";
import { cellText, exportableColumns } from "./cellRenderers";
import type { TableColumn } from "./columnsData";

/**
 * Excel file of a table as it looks: one column per table column, headed by
 * its name, with the text each cell shows. `rows` are the table's raw rows.
 */
export const exportTableToExcel = async (
  columns: readonly TableColumn[],
  rows: readonly any[],
  fileName = "liste.xlsx",
) => {
  const exported = exportableColumns(columns);
  const sheetRows = rows.map((row) =>
    Object.fromEntries(
      exported.map((column) => [
        column.name,
        cellText(column, row?.[column.id], row),
      ]),
    ),
  );
  await exportToExcel(sheetRows, fileName);
};
