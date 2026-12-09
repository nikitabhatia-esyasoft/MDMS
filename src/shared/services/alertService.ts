import API from "../../services/http";

import { notificationsChanged } from "./notificationService";

export const alertsChanged = "mdms:alerts-changed";

export interface AlertLifecycleDetails {
  id: string;
  status: "Open" | "Acknowledged" | "Resolved";

  isAutomaticallyGenerated: boolean;

  ruleKey: string | null;

  observedValue: number | null;

  thresholdValue: number | null;

  createdAt: string;

  lastDetectedAt: string | null;

  acknowledgedAt: string | null;

  acknowledgedById: string | null;

  resolvedAt: string | null;

  resolvedById: string | null;

  resolutionNote: string | null;
}

export async function getAlertLifecycle(
  alertId: string,
  signal?: AbortSignal,
): Promise<AlertLifecycleDetails> {
  const response = await API.get<AlertLifecycleDetails>(
    `/alerts/${encodeURIComponent(alertId)}/lifecycle`,
    { signal },
  );

  return response.data;
}

export async function acknowledgeAlert(alertId: string): Promise<void> {
  await API.patch(`/alerts/${encodeURIComponent(alertId)}/acknowledge`);

  window.dispatchEvent(new Event(alertsChanged));
}

export async function resolveAlert(
  alertId: string,
  note: string,
): Promise<void> {
  await API.patch(`/alerts/${encodeURIComponent(alertId)}/resolve`, {
    note: note.trim(),
  });

  window.dispatchEvent(new Event(alertsChanged));

  window.dispatchEvent(new Event(notificationsChanged));
}
