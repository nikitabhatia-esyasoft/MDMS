import { useCallback, useState } from "react";

import type { FormEvent } from "react";

import {
  PageHeader,
  Input,
  Toggle,
  Button,
  Skeleton,
  EmptyState,
} from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";
import { useToast } from "../../../shared/toast/useToast";

import { getApiError } from "../../../services/apiError";

import { updateZoneSettings } from "../../../shared/services/settingsService";

import { useZoneId } from "../hooks/useZoneId";
import { usePermissions } from "../../../shared/permissions/usePermissions";
import { PERMISSIONS } from "../../../shared/permissions/permissions";

import { getZoneSettings } from "../services/zoneService";

import type { ZoneSettings } from "../types/zone";

import "../zone.css";

function SettingsForm({
  initial,
  onSaved,
}: {
  initial: ZoneSettings;
  onSaved: () => void;
}) {
  const { can } = usePermissions();
  const canUpdateSettings = can(PERMISSIONS.ZONE_SETTINGS_UPDATE);
  const { showToast } = useToast();

  const [email, setEmail] = useState(initial.emailNotifications);

  const [sms, setSms] = useState(initial.smsNotifications);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canUpdateSettings) return;

    if (saving) return;

    const form = new FormData(event.currentTarget);

    const payload = {
      highConsumptionThreshold: Number(form.get("highConsumptionThreshold")),
      lowConsumptionThreshold: Number(form.get("lowConsumptionThreshold")),
      abnormalReadingFrequency: Number(form.get("abnormalReadingFrequency")),
      inactiveMeterDays: Number(form.get("inactiveMeterDays")),
      emailNotifications: email,
      smsNotifications: sms,
    };

    setError("");

    if (payload.highConsumptionThreshold <= payload.lowConsumptionThreshold) {
      setError("High threshold must exceed low threshold.");

      return;
    }

    setSaving(true);

    try {
      const result = await updateZoneSettings(payload);

      showToast(result.message, "success");

      onSaved();
    } catch (error) {
      const message = getApiError(error, "Unable to save zone settings.");

      setError(message);

      showToast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="zone-page"
      onSubmit={save}
      onReset={() => {
        setEmail(initial.emailNotifications);
        setSms(initial.smsNotifications);
        setError("");
      }}
    >
      <fieldset
        disabled={saving}
        className="zone-page"
        style={{
          border: 0,
          padding: 0,
          margin: 0,
          minWidth: 0,
        }}
      >
        <section className="zone-panel">
          <h2>Consumption thresholds</h2>

          <div className="zone-filters">
            <Input
              label="High consumption threshold (kWh)"
              name="highConsumptionThreshold"
              type="number"
              required
              min={0}
              max={1000000000}
              step="0.0001"
              defaultValue={initial.highConsumptionThreshold}
            />

            <Input
              label="Low consumption threshold (kWh)"
              name="lowConsumptionThreshold"
              type="number"
              required
              min={0}
              max={1000000000}
              step="0.0001"
              defaultValue={initial.lowConsumptionThreshold}
            />

            <Input
              label="Abnormal reading frequency"
              name="abnormalReadingFrequency"
              type="number"
              required
              min={1}
              max={100000}
              step={1}
              defaultValue={initial.abnormalReadingFrequency}
            />

            <Input
              label="Inactive meter duration (days)"
              name="inactiveMeterDays"
              type="number"
              required
              min={1}
              max={3650}
              step={1}
              defaultValue={initial.inactiveMeterDays}
            />
          </div>
        </section>

        <section className="zone-panel">
          <h2>Notification preferences</h2>

          <Toggle
            label="Email notifications"
            checked={email}
            onChange={setEmail}
            disabled={saving}
          />

          <Toggle
            label="SMS notifications"
            checked={sms}
            onChange={setSms}
            disabled={saving}
          />
        </section>
      </fieldset>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="zone-actions">
        <Button type="reset" variant="secondary" disabled={saving}>
          Reset
        </Button>

        <Button
          type="submit"
          loading={saving}
          disabled={saving || !canUpdateSettings}
        >
          Save settings
        </Button>
      </div>
      {!canUpdateSettings && (
        <p role="status">You have read-only access to zone settings.</p>
      )}
    </form>
  );
}

export default function Settings() {
  const zone = useZoneId();

  const fetcher = useCallback(
    (signal: AbortSignal) => getZoneSettings(zone.zoneId, signal),
    [zone.zoneId],
  );

  const query = useFetch(fetcher, Boolean(zone.zoneId));

  if (zone.loading || query.loading) {
    return <Skeleton count={4} height={90} />;
  }

  if (!query.data) {
    return (
      <EmptyState
        title="Settings unavailable"
        description={zone.error || query.error}
        action={<Button onClick={query.refresh}>Retry</Button>}
      />
    );
  }

  return (
    <div className="zone-page">
      <PageHeader
        title="Zone Settings"
        subtitle="Configure operational thresholds and notification preferences."
      />

      <SettingsForm
        key={query.data.id}
        initial={query.data}
        onSaved={query.refresh}
      />
    </div>
  );
}
