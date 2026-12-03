import API from "../../../services/http";

export type CsvKind = "customers" | "meters";

export interface CsvImportRow {
  rowNumber: number;
  cells: string[];
  errors: string[];
}

export interface CsvImportResult {
  columns: string[];
  rows: CsvImportRow[];
  imported: number;
  emailsAccepted: number;
}

export async function previewCsv(kind: CsvKind, csv: string) {
  const response = await API.post<CsvImportResult>(`/imports/${kind}/preview`, {
    csv,
  });

  return response.data;
}

export async function importCsv(kind: CsvKind, csv: string) {
  const response = await API.post<CsvImportResult>(
    `/imports/${kind}/commit`,
    { csv },
    {
      timeout: 300000,
    },
  );

  return response.data;
}

export function downloadTemplate(kind: CsvKind) {
  const content =
    kind === "customers"
      ? "name,email,phone\r\n"
      : "meterNumber,ownerId,address,tariffCategory,tariffRate,installedDate\r\n";

  const blob = new Blob([content], {
    type: "text/csv;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = `${kind}-template.csv`;

  document.body.appendChild(link);

  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}
