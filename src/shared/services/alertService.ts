import API from "../../services/http";

import {
  notificationsChanged,
} from "./notificationService";

export const alertsChanged =
  "mdms:alerts-changed";

export async function resolveAlert(
  alertId: string,
  zoneId?: string,
): Promise<void> {
  void zoneId;

  await API.patch(
    `/alerts/${encodeURIComponent(alertId)}/resolve`,
  );

  window.dispatchEvent(
    new Event(alertsChanged),
  );

  window.dispatchEvent(
    new Event(notificationsChanged),
  );
}