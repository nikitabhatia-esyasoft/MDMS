import { useEffect, useRef } from "react";

import { Radio, Gauge } from "lucide-react";

import type {
  MeterCommandType,
} from "../types/bulkCommands";

interface Props {
  commandType: MeterCommandType;

  selectedCount: number;

  submitting: boolean;

  error: string | null;

  onConfirm: () => void;

  onCancel: () => void;
}

export default function ConfirmBulkCommand({
  commandType,
  selectedCount,
  submitting,
  error,
  onConfirm,
  onCancel,
}: Props) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const isPing =
    commandType === "PingMeter";

  const Icon = isPing ? Radio : Gauge;

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="bc-dialog"
      aria-labelledby="bc-confirm-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!submitting) {
          onCancel();
        }
      }}
    >
      <div className="bc-dialog-icon">
        <Icon size={28} />
      </div>

      <h2 id="bc-confirm-title">
        Confirm bulk command
      </h2>

      <p>
        You are about to execute the following
        command for the selected meters.
      </p>

      <div className="bc-confirm-summary">
        <div>
          <span>Command</span>

          <strong>
            {isPing
              ? "Ping Meter"
              : "Request Latest Reading"}
          </strong>
        </div>

        <div>
          <span>Selected meters</span>

          <strong>{selectedCount}</strong>
        </div>

        <div>
          <span>Execution</span>

          <strong>Asynchronous</strong>
        </div>
      </div>

      <div className="bc-info">
        Commands will be submitted to the backend
        and processed asynchronously through
        RabbitMQ and the command Worker.
      </div>

      {error && (
        <div
          className="bc-error"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="bc-dialog-actions">
        <button
          type="button"
          className="bc-button bc-secondary"
          disabled={submitting}
          onClick={onCancel}
        >
          Cancel
        </button>

        <button
          type="button"
          className="bc-button bc-primary"
          disabled={submitting}
          onClick={onConfirm}
        >
          {submitting
            ? "Submitting..."
            : error
              ? "Retry submission"
              : "Confirm and execute"}
        </button>
      </div>
    </dialog>
  );
}
