import {
  useEffect,
  useState,
} from "react";

import {
  getAccessToken,
} from "../../auth/utils/sessionStorage";

import {
  useLiveMeterReadings,
} from "./useLiveMeterReadings";

import {
  getRecentMeterReadings,
} from "../services/liveMonitoringService";

import {
  mergeMonitoringReadings,
  MAX_MONITORING_POINTS,
} from "../utils/mergeMonitoringReadings";

import type {
  LiveMeterOption,
  LiveMonitoringPoint,
  MonitoringStatus,
} from "../types/liveMonitoring";

const POLL_INTERVAL_MS = 10_000;

const STALE_AFTER_MS = 45_000;

interface MonitoringState {
  key: string;

  meter: LiveMeterOption | null;

  readings: LiveMonitoringPoint[];

  lastSyncedAt: string | null;

  error: string | null;

  loading: boolean;
}

function initialState(
  key: string,
): MonitoringState {
  return {
    key,

    meter: null,

    readings: [],

    lastSyncedAt: null,

    error: null,

    loading: true,
  };
}

export function useLiveMonitoring(
  meterId: string,
  windowMinutes = 15,
) {
  const token = getAccessToken();

  const key = JSON.stringify([
    token,
    meterId,
    windowMinutes,
  ]);

  const live = useLiveMeterReadings(
    Boolean(meterId && token),
  );

  const [state, setState] =
    useState<MonitoringState>(
      () => initialState(key),
    );

  const [now, setNow] =
    useState(() => Date.now());

  const [refreshVersion, setRefreshVersion] =
    useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!meterId || !token) {
      return;
    }

    let disposed = false;

    let timer:
      ReturnType<typeof setTimeout> |
      undefined;

    let controller:
      AbortController |
      undefined;

    async function poll() {
      if (
        disposed ||
        getAccessToken() !== token
      ) {
        return;
      }

      controller = new AbortController();

      try {
        const response =
          await getRecentMeterReadings(
            meterId,
            windowMinutes,
            MAX_MONITORING_POINTS,
            controller.signal,
          );

        if (
          disposed ||
          getAccessToken() !== token
        ) {
          return;
        }

        setState((previous) => {
          const current =
            previous.key === key
              ? previous
              : initialState(key);

          return {
            ...current,

            meter: response.meter,

            readings: mergeMonitoringReadings(
              current.readings,
              response.readings,
              meterId,
              windowMinutes,
            ),

            lastSyncedAt:
              new Date().toISOString(),

            loading: false,

            error: null,
          };
        });
      } catch {
        if (
          disposed ||
          controller.signal.aborted ||
          getAccessToken() !== token
        ) {
          return;
        }

        setState((previous) => ({
          ...(previous.key === key
            ? previous
            : initialState(key)),

          loading: false,

          error:
            "Unable to synchronize meter readings.",
        }));
      } finally {
        if (
          !disposed &&
          getAccessToken() === token
        ) {
          timer = setTimeout(
            () => void poll(),
            POLL_INTERVAL_MS,
          );
        }
      }
    }

    void poll();

    return () => {
      disposed = true;

      controller?.abort();

      if (timer !== undefined) {
        clearTimeout(timer);
      }
    };
  }, [
    meterId,
    windowMinutes,
    token,
    key,
    refreshVersion,
    live.status,
  ]);

  const current =
    state.key === key
      ? state
      : initialState(key);

  const meter = current.meter;

  const authorized =
    Boolean(meter && meter.id === meterId);

  const livePoints =
    authorized && !current.error
      ? live.readings.filter(
          (reading) =>
            reading.meterId === meterId,
        )
      : [];

  const readings = mergeMonitoringReadings(
    current.readings,
    livePoints,
    meterId,
    windowMinutes,
    now,
  );

  const latestReading =
    readings.at(-1) ?? null;

  const latestSignalRReading =
    authorized && !current.error
      ? live.latestByMeter[meterId]
      : undefined;

  const lastReadingAt = [
    meter?.lastReadingAt,
    latestReading?.timestamp,
    latestSignalRReading?.timestamp,
  ]
    .filter(
      (value): value is string =>
        Boolean(value),
    )
    .sort(
      (a, b) =>
        Date.parse(b) - Date.parse(a),
    )[0] ?? null;

  const lastSyncedAt =
    current.lastSyncedAt;

  const readingAge =
    lastReadingAt
      ? Math.max(
          0,
          now - Date.parse(lastReadingAt),
        )
      : null;

  const syncAge =
    lastSyncedAt
      ? Math.max(
          0,
          now - Date.parse(lastSyncedAt),
        )
      : null;

  let status: MonitoringStatus;

  if (!meterId) {
    status = "waiting";
  } else if (current.loading) {
    status = "connecting";
  } else if (
    current.error &&
    (
      syncAge === null ||
      syncAge > STALE_AFTER_MS
    )
  ) {
    status = "offline";
  } else if (meter?.isActive === false) {
    status = "inactive";
  } else if (readingAge === null) {
    status = "waiting";
  } else if (
    readingAge > STALE_AFTER_MS
  ) {
    status = "stale";
  } else if (
    live.status === "connected" &&
    !current.error
  ) {
    status = "live";
  } else {
    status = "polling";
  }

  const recentConsumption =
    readings.reduce(
      (total, reading) =>
        total + reading.consumptionKwh,
      0,
    );

  return {
    meter,

    readings,

    latestReading,

    latestSignalRReading,

    lastReadingAt,

    lastSyncedAt,

    recentConsumption,

    status,

    connectionStatus: live.status,

    error: current.error,

    loading: current.loading,

    refresh: () => {
      setRefreshVersion(
        (previous) => previous + 1,
      );
    },
  };
}