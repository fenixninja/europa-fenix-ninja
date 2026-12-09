export interface ExcelSheetSpec {
  name: string;
  headers: string[];
  rows: (string | number)[][];
  columnWidths?: number[];
}

export async function downloadExcelWorkbook(
  fileName: string,
  sheets: ExcelSheetSpec[]
): Promise<void> {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");

  const data = sheets.map((sheet) => {
    const headerRow = sheet.headers.map((h) => ({
      value: h,
      fontWeight: "bold" as const,
      color: "#FFFFFF",
      backgroundColor: "#DC2626",
      alignVertical: "center" as const,
      wrap: true,
    }));

    const bodyRows = sheet.rows.map((row) =>
      row.map((cell) => ({
        value: cell,
        type: typeof cell === "number" ? Number : String,
        wrap: true,
        alignVertical: "top" as const,
      }))
    );

    return [headerRow, ...bodyRows];
  });

  const columns = sheets.map((sheet) =>
    (sheet.columnWidths || sheet.headers.map(() => 24)).map((w) => ({ width: w }))
  );

  // Excel sheet names max 31 chars, no []:*?/\
  const sheetNames = sheets.map((s) =>
    s.name.replace(/[\[\]:*?\/\\]/g, " ").trim().slice(0, 31) || "Hoja"
  );

  await writeXlsxFile(data, {
    columns,
    sheets: sheetNames,
    fileName: fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`,
  });
}
