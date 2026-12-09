import { useRef, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { retryBulkCommands, downloadCommandCsv } from "../services/advancedCommandService";
import { getBulkCommandError } from "../services/bulkCommandService";

interface FailedCommand {
  commandId: string;
  meterNumber: string;
  errorMessage?: string | null;
}

interface Props {
  requestId: string;
  failedCommands: FailedCommand[];
  terminal: boolean;
  canRetry: boolean;
  canExport: boolean;
  onRetryCreated: (requestId: string) => void;
}

export default function AdvancedCommandActions({
  requestId,
  failedCommands,
  terminal,
  canRetry,
  canExport,
  onRetryCreated,
}: Props) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const keyRef = useRef<string | null>(null);

  function openRetry() {
    setSelected(failedCommands.map((command) => command.commandId));
    keyRef.current = crypto.randomUUID();
    setError(null);
    setOpen(true);
  }

  function toggle(commandId: string) {
    if (busy) return;
    keyRef.current = crypto.randomUUID();
    setSelected((previous) => previous.includes(commandId)
      ? previous.filter((id) => id !== commandId)
      : [...previous, commandId]);
  }

  async function submitRetry() {
    if (busy || !canRetry || !terminal || selected.length === 0) return;
    setBusy(true);
    setError(null);
    keyRef.current ??= crypto.randomUUID();
    try {
      const result = await retryBulkCommands(requestId, selected, keyRef.current);
      setOpen(false);
      keyRef.current = null;
      onRetryCreated(result.requestId);
    } catch (err) {
      setError(getBulkCommandError(err));
    } finally {
      setBusy(false);
    }
  }

  async function exportCsv() {
    if (exporting || !canExport) return;
    setExporting(true);
    setError(null);
    try {
      await downloadCommandCsv(requestId);
    } catch {
      setError("Unable to export command results.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <section className="bc-advanced-actions">
      <div className="bc-action-buttons">
        {canRetry && (
          <button type="button" className="bc-button bc-secondary"
            disabled={!terminal || failedCommands.length === 0 || busy}
            onClick={openRetry}>
            <RefreshCw size={16} /> Retry failed ({failedCommands.length})
          </button>
        )}
        {canExport && (
          <button type="button" className="bc-button bc-secondary"
            disabled={exporting} onClick={() => void exportCsv()}>
            <Download size={16} /> {exporting ? "Exporting..." : "Export CSV"}
          </button>
        )}
      </div>

      {error && <div className="bc-advanced-error" role="alert">{error}</div>}

      {open && canRetry && (
        <div className="bc-retry-panel">
          <h3>Retry failed commands</h3>
          <p>A new execution request will be created. Original command results will remain unchanged.</p>
          <div className="bc-retry-selection">
            <button type="button" disabled={busy} onClick={() => {
              keyRef.current = crypto.randomUUID();
              setSelected(failedCommands.map((command) => command.commandId));
            }}>Select all</button>
            <button type="button" disabled={busy} onClick={() => {
              keyRef.current = crypto.randomUUID();
              setSelected([]);
            }}>Clear selection</button>
          </div>
          <div className="bc-retry-list">
            {failedCommands.map((command) => (
              <label key={command.commandId} className="bc-retry-item">
                <input type="checkbox" checked={selected.includes(command.commandId)}
                  disabled={busy} onChange={() => toggle(command.commandId)} />
                <div>
                  <strong>{command.meterNumber}</strong>
                  <small>{command.errorMessage || "Command failed"}</small>
                </div>
              </label>
            ))}
          </div>
          <div className="bc-action-buttons">
            <button type="button" className="bc-button bc-secondary"
              disabled={busy} onClick={() => setOpen(false)}>Cancel</button>
            <button type="button" className="bc-button bc-primary"
              disabled={busy || selected.length === 0 || !terminal}
              onClick={() => void submitRetry()}>
              {busy ? "Submitting..." : `Retry ${selected.length} commands`}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
