import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

/**
 * Exports an array of plain JSON records to an .xlsx download using ExcelJS.
 */
export async function exportJsonToExcel(
  rows: Record<string, any>[],
  fileName: string,
  sheetName = "Data"
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);
  const safeRows = Array.isArray(rows) ? rows : [];

  if (safeRows.length > 0) {
    const keySet = new Set<string>();
    for (const row of safeRows) {
      if (row && typeof row === "object") {
        Object.keys(row).forEach((k) => keySet.add(k));
      }
    }
    const keys = Array.from(keySet);
    worksheet.columns = keys.map((key) => ({ header: key, key }));
    worksheet.addRows(safeRows);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  saveAs(blob, fileName);
}
