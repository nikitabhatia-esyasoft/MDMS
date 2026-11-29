import {
  useCallback,
  useState,
} from "react";

import {
  PageHeader,
  Input,
  Toggle,
  Button,
  Skeleton,
  EmptyState,
} from "../../../shared/components";

import { useFetch } from
  "../../../shared/hooks/useFetch";

import { useZoneId } from
  "../hooks/useZoneId";

import { getZoneSettings } from
  "../services/zoneService";

import type {
  ZoneSettings,
} from "../types/zone";

import "../zone.css";

function SettingsForm({
  initial,
}: {
  initial: ZoneSettings;
}) {
  const [settings, setSettings] =
    useState<ZoneSettings>(initial);

  function update<K extends keyof ZoneSettings>(
    key: K,
    value: ZoneSettings[K]
  ) {
    setSettings(previous => ({
      ...previous,
      [key]: value,
    }));
  }

  const invalidThreshold =
    settings.lowConsumptionThreshold < 0 ||
    settings.highConsumptionThreshold <=
      settings.lowConsumptionThreshold;

  return (
    <>

      <section className="zone-panel">

        <h2>Consumption thresholds</h2>

        <div className="zone-filters">

          <Input
            label="High consumption threshold (kWh)"
            type="number"
            min={0}
            value={settings.highConsumptionThreshold}
            onChange={event =>
              update(
                "highConsumptionThreshold",
                Number(event.target.value)
              )
            }
            error={
              invalidThreshold
                ? "High threshold must exceed low threshold"
                : undefined
            }
          />

          <Input
            label="Low consumption threshold (kWh)"
            type="number"
            min={0}
            value={settings.lowConsumptionThreshold}
            onChange={event =>
              update(
                "lowConsumptionThreshold",
                Number(event.target.value)
              )
            }
          />

          <Input
            label="Abnormal reading frequency"
            type="number"
            min={1}
            value={settings.abnormalReadingFrequency}
            onChange={event =>
              update(
                "abnormalReadingFrequency",
                Number(event.target.value)
              )
            }
          />

          <Input
            label="Inactive meter duration (hours)"
            type="number"
            min={1}
            value={settings.inactiveMeterDuration}
            onChange={event =>
              update(
                "inactiveMeterDuration",
                Number(event.target.value)
              )
            }
          />

        </div>

      </section>

      <section className="zone-panel">

        <h2>Notification preferences</h2>

        <Toggle
          label="Email notifications"
          description="Receive operational alerts by email"
          checked={settings.emailNotifications}
          onChange={checked =>
            update("emailNotifications", checked)
          }
        />

        <Toggle
          label="SMS notifications"
          description="Receive operational alerts by SMS"
          checked={settings.smsNotifications}
          onChange={checked =>
            update("smsNotifications", checked)
          }
        />

      </section>

      <div className="zone-actions">

        <Button
          variant="secondary"
          onClick={() => setSettings(initial)}
        >
          Reset
        </Button>

        <Button disabled>
          Save settings
        </Button>

      </div>

      <div className="zone-note">
        Settings are loaded from JSON Server.
        Changes are temporary in Phase 1.
      </div>

    </>
  );
}

export default function Settings() {
  const zone = useZoneId();

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getZoneSettings(zone.zoneId, signal),
    [zone.zoneId]
  );

  const query = useFetch(
    fetcher,
    Boolean(zone.zoneId)
  );

  if (zone.loading || query.loading) {
    return <Skeleton count={4} height={90} />;
  }

  if (!query.data) {
    return (
      <EmptyState
        title="Settings unavailable"
        description={zone.error || query.error}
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
      />

    </div>
  );
}