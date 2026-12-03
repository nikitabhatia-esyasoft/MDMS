import { useState } from "react";

import { ConfirmDialog } from "../../../shared/components";

import { useToast } from "../../../shared/toast/useToast";

import { getApiError } from "../../../services/apiError";

import { setMeterStatus } from "../../../shared/services/meterManagementService";

import type { Meter } from "../../../shared/types/models";

interface Props {
  meter: Meter | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function MeterStatusDialog({ meter, onClose, onSaved }: Props) {
  const { showToast } = useToast();

  const [saving, setSaving] = useState(false);

  const deactivating = meter?.status === "Active";

  async function confirm() {
    if (!meter || saving) return;

    setSaving(true);

    try {
      const result = await setMeterStatus(meter.id, !deactivating);

      showToast(result.message, "success");
    } catch (error) {
      showToast(getApiError(error, "Unable to change meter status."), "error");
    } finally {
      setSaving(false);

      onSaved();

      onClose();
    }
  }

  return (
    <ConfirmDialog
      open={Boolean(meter)}
      title={deactivating ? "Deactivate meter" : "Activate meter"}
      message={
        deactivating
          ? `Deactivate ${meter?.id}? It will no longer be counted as an active meter. Historical readings and bills will be preserved.`
          : `Activate ${meter?.id ?? ""}?`
      }
      danger={deactivating}
      loading={saving}
      confirmLabel={deactivating ? "Deactivate" : "Activate"}
      onCancel={() => {
        if (!saving) {
          onClose();
        }
      }}
      onConfirm={() => {
        void confirm();
      }}
    />
  );
}
