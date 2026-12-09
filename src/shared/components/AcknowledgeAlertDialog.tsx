import { useRef, useState } from "react";

import ConfirmDialog from "./ConfirmDialog";

import { acknowledgeAlert } from "../services/alertService";

import { useToast } from "../toast/useToast";

import type { Alert } from "../types/models";

import { getApiError } from "../../services/apiError";

interface Props {
  alert: Alert | null;

  onCancel: () => void;

  onAcknowledged: () => void;
}

export default function AcknowledgeAlertDialog({
  alert,
  onCancel,
  onAcknowledged,
}: Props) {
  const { showToast } = useToast();

  const [saving, setSaving] = useState(false);

  const pending = useRef(false);

  async function confirm() {
    if (!alert || pending.current) {
      return;
    }

    pending.current = true;

    setSaving(true);

    try {
      await acknowledgeAlert(alert.id);

      showToast("Alert acknowledged.", "success");

      onAcknowledged();
    } catch (error) {
      showToast(
        getApiError(error, "Unable to acknowledge the alert."),
        "error",
      );
    } finally {
      pending.current = false;

      setSaving(false);
    }
  }

  return (
    <ConfirmDialog
      open={alert !== null}
      title="Acknowledge alert?"
      message={
        `${alert?.title ?? "This alert"} ` + "will move to Acknowledged."
      }
      confirmLabel="Acknowledge"
      loading={saving}
      onCancel={() => {
        if (!pending.current) {
          onCancel();
        }
      }}
      onConfirm={() => void confirm()}
    />
  );
}
