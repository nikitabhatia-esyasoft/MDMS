import { useEffect } from "react";

import { alertsChanged } from "../services/alertService";

export function useAlertRefresh(
  refresh: () => void,
  enabled = true,
  intervalMs = 15000,
) {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    function refreshVisible() {
      if (document.visibilityState === "visible") {
        refresh();
      }
    }

    window.addEventListener(alertsChanged, refreshVisible);

    document.addEventListener("visibilitychange", refreshVisible);

    const interval = window.setInterval(refreshVisible, intervalMs);

    return () => {
      window.removeEventListener(alertsChanged, refreshVisible);

      document.removeEventListener("visibilitychange", refreshVisible);

      window.clearInterval(interval);
    };
  }, [refresh, enabled, intervalMs]);
}
