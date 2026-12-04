import { useEffect } from "react";

import {
  getSessionStatus,
  recordSessionActivity,
} from "../services/sessionService";

import { getAccessToken } from "../utils/sessionStorage";

const CHECK_INTERVAL = 5000;

const ACTIVITY_EVENTS = [
  "pointermove",
  "pointerdown",
  "keydown",
  "touchstart",
  "wheel",
] as const;

export function useSessionMonitor(
  accessToken: string | null,
  onExpired: () => void,
) {
  useEffect(() => {
    if (!accessToken) {
      return;
    }

    const controller = new AbortController();

    let disposed = false;

    let pendingActivityAt = 0;

    let requestInProgress = false;

    let knownDeadline: number | null = null;

    function handleActivity(event: Event) {
      if (event.isTrusted && document.visibilityState === "visible") {
        pendingActivityAt = Date.now();
      }
    }

    async function checkSession() {
      if (disposed || requestInProgress || getAccessToken() !== accessToken) {
        return;
      }

      requestInProgress = true;

      const startedAt = Date.now();

      const hasRecentActivity =
        pendingActivityAt > 0 &&
        startedAt - pendingActivityAt <= CHECK_INTERVAL * 2 &&
        document.visibilityState === "visible";

      pendingActivityAt = 0;

      try {
        const status = hasRecentActivity
          ? await recordSessionActivity(controller.signal)
          : await getSessionStatus(controller.signal);

        if (disposed || getAccessToken() !== accessToken) {
          return;
        }

        const remaining =
          Date.parse(status.expiresAt) - Date.parse(status.serverTime);

        if (!Number.isFinite(remaining)) {
          onExpired();

          return;
        }

        knownDeadline = startedAt + Math.max(0, remaining);

        if (remaining <= 0) {
          onExpired();
        }
      } catch {
        if (disposed || getAccessToken() !== accessToken) {
          return;
        }

        if (knownDeadline !== null && Date.now() >= knownDeadline) {
          onExpired();
        }
      } finally {
        requestInProgress = false;
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        void checkSession();
      }
    }

    for (const event of ACTIVITY_EVENTS) {
      window.addEventListener(event, handleActivity, { passive: true });
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    window.addEventListener("focus", handleVisibilityChange);

    const timer = window.setInterval(() => void checkSession(), CHECK_INTERVAL);

    void checkSession();

    return () => {
      disposed = true;

      controller.abort();

      window.clearInterval(timer);

      for (const event of ACTIVITY_EVENTS) {
        window.removeEventListener(event, handleActivity);
      }

      document.removeEventListener("visibilitychange", handleVisibilityChange);

      window.removeEventListener("focus", handleVisibilityChange);
    };
  }, [accessToken, onExpired]);
}
