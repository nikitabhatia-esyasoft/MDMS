export const alertsChanged = "mdms:alerts-changed";

export function resolveAlert(alertId: string, zoneId?: string): Promise<void> {
  void alertId;
  void zoneId;

  return Promise.reject(new Error("Alert resolution is not available yet."));
}
