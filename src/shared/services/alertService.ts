import API from "../../services/http";
import { getCollection } from "../../services/api";
import type { Alert } from "../types/models";

export const alertsChanged = "mdms:alerts-changed";

export async function resolveAlert(alertId: string, zoneId?: string) {
  if (zoneId !== undefined) {
    const alerts = await getCollection<Alert>("/alerts", { id: alertId, zoneId });
    if (!alerts.some(alert => alert.id === alertId && alert.zoneId === zoneId)) {
      throw new Error("Alert is outside the selected zone.");
    }
  }

  await API.patch<Alert>(`/alerts/${encodeURIComponent(alertId)}`, { status: "Resolved" });
  window.dispatchEvent(new Event(alertsChanged));
}
