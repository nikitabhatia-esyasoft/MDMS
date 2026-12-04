import { useState } from "react";

import { Upload, Download } from "lucide-react";

import { Button, Modal, StatusBadge } from "../../../shared/components";

import { useToast } from "../../../shared/toast/useToast";

import { getApiError } from "../../../services/apiError";

import {
  previewCsv,
  importCsv,
  downloadTemplate,
} from "../services/csvImportService";

import type { CsvKind, CsvImportResult } from "../services/csvImportService";

interface Props {
  kind: CsvKind;
  onImported: () => void;
}

export default function CsvImportButton({ kind, onImported }: Props) {
  const { showToast } = useToast();

  const [open, setOpen] = useState(false);

  const [csv, setCsv] = useState("");

  const [filename, setFilename] = useState("");

  const [preview, setPreview] = useState<CsvImportResult | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const invalidRows =
    preview?.rows.filter((row) => row.errors.length > 0).length ?? 0;

  function openModal() {
    setCsv("");
    setFilename("");
    setPreview(null);
    setError("");
    setOpen(true);
  }

  function closeModal() {
    if (!loading) {
      setOpen(false);
    }
  }

  async function selectFile(file?: File) {
    setPreview(null);
    setError("");
    setCsv("");
    setFilename("");

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Please select a CSV file.");
      return;
    }

    if (file.size > 262144) {
      setError("Maximum file size is 256 KB.");
      return;
    }

    setLoading(true);

    try {
      const content = await file.text();

      setCsv(content);
      setFilename(file.name);
    } catch {
      setError("Unable to read the selected file.");
    } finally {
      setLoading(false);
    }
  }

  async function validate() {
    if (!csv || loading) return;

    setLoading(true);
    setError("");
    setPreview(null);

    try {
      const result = await previewCsv(kind, csv);

      setPreview(result);
    } catch (error) {
      const message = getApiError(error, "CSV validation failed.");

      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function confirmImport() {
    if (!preview || invalidRows > 0 || loading) {
      return;
    }

    const confirmed = window.confirm(`Import ${preview.rows.length} ${kind}?`);

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      const result = await importCsv(kind, csv);

      setPreview(result);

      if (result.imported === 0) {
        setError("Validation failed. Correct the highlighted rows.");

        return;
      }

      const emailFailed =
        kind === "customers" && result.emailsAccepted < result.imported;

      showToast(
        emailFailed
          ? `${result.imported} customers imported. Credentials email accepted for ${result.emailsAccepted}. Other customers can use password recovery.`
          : `${result.imported} ${kind} imported successfully.`,
        emailFailed ? "warning" : "success",
        8000,
      );

      setOpen(false);

      onImported();
    } catch (error) {
      const message = getApiError(error, "Import failed.");

      setError(message);

      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button
        variant="secondary"
        icon={<Upload size={18} />}
        onClick={openModal}
      >
        Import CSV
      </Button>

      <Modal
        open={open}
        title={`Import ${kind}`}
        description="Upload a CSV file, validate its rows and confirm the import."
        size="lg"
        onClose={closeModal}
        closeOnBackdrop={!loading}
        footer={
          <>
            <Button variant="secondary" disabled={loading} onClick={closeModal}>
              Cancel
            </Button>

            <Button
              disabled={
                !preview || invalidRows > 0 || preview.rows.length === 0
              }
              loading={loading}
              onClick={() => void confirmImport()}
            >
              Import {preview?.rows.length ?? 0} rows
            </Button>
          </>
        }
      >
        <div className="zone-form">
          <Button
            variant="secondary"
            icon={<Download size={16} />}
            disabled={loading}
            onClick={() => downloadTemplate(kind)}
          >
            Download CSV template
          </Button>

          <label htmlFor={`csv-${kind}`}>Select CSV file</label>

          <input
            id={`csv-${kind}`}
            type="file"
            accept=".csv,text/csv"
            disabled={loading}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];

              event.currentTarget.value = "";

              void selectFile(file);
            }}
          />

          {filename && <p>{filename}</p>}

          <p className="zone-muted">
            Maximum {kind === "customers" ? 10 : 100} records per file.
          </p>

          <Button
            disabled={!csv}
            loading={loading}
            onClick={() => void validate()}
          >
            Validate and preview
          </Button>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          {preview && (
            <>
              <div className="zone-details-grid">
                <div>
                  <span>Total rows</span>
                  <strong>{preview.rows.length}</strong>
                </div>

                <div>
                  <span>Valid rows</span>
                  <strong>{preview.rows.length - invalidRows}</strong>
                </div>

                <div>
                  <span>Invalid rows</span>
                  <strong>{invalidRows}</strong>
                </div>
              </div>

              <div
                style={{
                  overflow: "auto",
                  maxHeight: 350,
                }}
              >
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: 13,
                  }}
                >
                  <thead>
                    <tr>
                      <th>Row</th>

                      {preview.columns.map((column) => (
                        <th key={column} style={{ padding: 10 }}>
                          {column}
                        </th>
                      ))}

                      <th>Validation</th>
                    </tr>
                  </thead>

                  <tbody>
                    {preview.rows.map((row) => (
                      <tr key={row.rowNumber}>
                        <td>{row.rowNumber}</td>

                        {preview.columns.map((column, index) => (
                          <td key={column} style={{ padding: 10 }}>
                            {row.cells[index] ?? ""}
                          </td>
                        ))}

                        <td style={{ padding: 10 }}>
                          <StatusBadge
                            status={row.errors.length ? "Failed" : "Success"}
                          />

                          {row.errors.map((message, index) => (
                            <p key={index} className="form-error">
                              {message}
                            </p>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {invalidRows > 0 && (
                <p className="form-error">
                  Correct all invalid rows and upload the file again.
                </p>
              )}
            </>
          )}
        </div>
      </Modal>
    </>
  );
}
