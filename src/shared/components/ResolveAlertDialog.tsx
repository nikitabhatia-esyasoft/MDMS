import { useRef, useState } from "react";
import ConfirmDialog from "./ConfirmDialog";
import { resolveAlert } from "../services/alertService";
import { useToast } from "../toast/useToast";
import type { Alert } from "../types/models";

interface Props {
  alert: Alert | null;
  zoneId?: string;
  onCancel: () => void;
  onResolved: () => void;
}

export default function ResolveAlertDialog({ alert, zoneId, onCancel, onResolved }: Props) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);

  async function confirm() {
    if (!alert || pending.current || (zoneId !== undefined && !zoneId)) return;

    pending.current = true;
    setSaving(true);
    try {
      await resolveAlert(alert.id, zoneId);
      onResolved();
      showToast("Alert resolved.", "success");
    } catch {
      showToast("Unable to resolve the alert. Please try again.", "error");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <ConfirmDialog
      open={alert !== null}
      title="Resolve alert?"
      message={`${alert?.title ?? "This alert"} will move to Resolved.`}
      confirmLabel="Resolve alert"
      loading={saving}
      onCancel={onCancel}
      onConfirm={() => void confirm()}
    />
  );
}
