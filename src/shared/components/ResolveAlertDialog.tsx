import { useRef, useState } from "react";

import Modal from "./Modal";

import Button from "./Button";

import { resolveAlert } from "../services/alertService";

import { useToast } from "../toast/useToast";

import type { Alert } from "../types/models";

import { getApiError } from "../../services/apiError";

interface Props {
  alert: Alert | null;

  zoneId?: string;

  onCancel: () => void;

  onResolved: () => void;
}

export default function ResolveAlertDialog(props: Props) {
  if (!props.alert) {
    return null;
  }

  return (
    <ResolveAlertForm
      key={props.alert.id}
      alert={props.alert}
      onCancel={props.onCancel}
      onResolved={props.onResolved}
    />
  );
}

interface FormProps {
  alert: Alert;

  onCancel: () => void;

  onResolved: () => void;
}

function ResolveAlertForm({ alert, onCancel, onResolved }: FormProps) {
  const { showToast } = useToast();

  const [note, setNote] = useState("");

  const [saving, setSaving] = useState(false);

  const pending = useRef(false);

  const valid = note.trim().length > 0 && note.trim().length <= 2000;

  async function confirm() {
    if (!valid || pending.current) {
      return;
    }

    pending.current = true;

    setSaving(true);

    try {
      await resolveAlert(alert.id, note);

      showToast("Alert resolved.", "success");

      onResolved();
    } catch (error) {
      showToast(getApiError(error, "Unable to resolve the alert."), "error");
    } finally {
      pending.current = false;

      setSaving(false);
    }
  }

  function close() {
    if (!pending.current) {
      onCancel();
    }
  }

  return (
    <Modal open title="Resolve alert" onClose={close}>
      <form
        className="alert-resolution-form"
        onSubmit={(event) => {
          event.preventDefault();

          void confirm();
        }}
      >
        <p>
          Resolving: <strong>{alert.title}</strong>
        </p>

        <label htmlFor="resolution-note">Resolution note *</label>

        <textarea
          id="resolution-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Describe the issue and how it was resolved..."
          rows={5}
          maxLength={2000}
          disabled={saving}
          required
        />

        <small>{note.length}/2000 characters</small>

        <div className="alert-resolution-actions">
          <Button
            type="button"
            variant="secondary"
            disabled={saving}
            onClick={close}
          >
            Cancel
          </Button>

          <Button type="submit" disabled={!valid || saving}>
            {saving ? "Resolving..." : "Resolve alert"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
