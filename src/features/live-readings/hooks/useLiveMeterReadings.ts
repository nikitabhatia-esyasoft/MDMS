import { useEffect, useState } from "react";

import { useAuth } from "../../auth/context/useAuth";

import { getAccessToken } from "../../auth/utils/sessionStorage";

import {
  createMeterHubConnection,
  METER_READINGS_EVENT,
} from "../services/meterHubService";

import type {
  LiveMeterReading,
  LiveMeterReadingState,
} from "../types/liveReading";

const MAX_READINGS = 300;

const MAX_TRACKED_METERS = 1000;

const INITIAL_RETRY_DELAY = 5000;

function createInitialState(): LiveMeterReadingState {
  return {
    status: "disconnected",

    readings: [],

    latestByMeter: {},

    lastSyncedAt: null,

    error: null,
  };
}

function isValidReading(value: unknown): value is LiveMeterReading {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const reading = value as Record<string, unknown>;

  return (
    typeof reading.meterId === "string" &&
    reading.meterId.length > 0 &&
    typeof reading.meterNumber === "string" &&
    typeof reading.zoneId === "string" &&
    typeof reading.timestamp === "string" &&
    Number.isFinite(Date.parse(reading.timestamp)) &&
    typeof reading.consumptionKwh === "number" &&
    Number.isFinite(reading.consumptionKwh) &&
    reading.consumptionKwh >= 0 &&
    typeof reading.cumulativeReading === "number" &&
    Number.isFinite(reading.cumulativeReading) &&
    reading.cumulativeReading >= 0 &&
    typeof reading.powerKw === "number" &&
    Number.isFinite(reading.powerKw) &&
    reading.powerKw >= 0 &&
    typeof reading.isSimulated === "boolean" &&
    typeof reading.isSpike === "boolean"
  );
}

function readingKey(reading: LiveMeterReading): string {
  return JSON.stringify([reading.meterId, reading.timestamp]);
}

function mergeReadings(
  previous: LiveMeterReading[],
  incoming: LiveMeterReading[],
): LiveMeterReading[] {
  const unique = new Map<string, LiveMeterReading>();

  for (const reading of previous) {
    unique.set(readingKey(reading), reading);
  }

  for (const reading of incoming) {
    unique.set(readingKey(reading), reading);
  }

  return Array.from(unique.values())
    .sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp))
    .slice(-MAX_READINGS);
}

function mergeLatestReadings(
  previous: Record<string, LiveMeterReading>,
  incoming: LiveMeterReading[],
): Record<string, LiveMeterReading> {
  const latest = new Map(Object.entries(previous));

  for (const reading of incoming) {
    const existing = latest.get(reading.meterId);

    if (
      !existing ||
      Date.parse(reading.timestamp) >= Date.parse(existing.timestamp)
    ) {
      latest.set(reading.meterId, reading);
    }
  }

  return Object.fromEntries(
    Array.from(latest.entries())
      .sort((a, b) => Date.parse(b[1].timestamp) - Date.parse(a[1].timestamp))
      .slice(0, MAX_TRACKED_METERS),
  );
}

interface OwnedState {
  token: string | null;

  value: LiveMeterReadingState;
}

export function useLiveMeterReadings(enabled = true): LiveMeterReadingState {
  const { session, isLoggedIn } = useAuth();

  const token = isLoggedIn && session ? getAccessToken() : null;

  const [ownedState, setOwnedState] = useState<OwnedState>(() => ({
    token: null,

    value: createInitialState(),
  }));

  useEffect(() => {
    if (!enabled || !token) {
      return;
    }

    let disposed = false;

    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const connection = createMeterHubConnection(token);

    function updateState(
      updater: (previous: LiveMeterReadingState) => LiveMeterReadingState,
    ) {
      if (disposed || getAccessToken() !== token) {
        return;
      }

      setOwnedState((previous) => ({
        token,

        value: updater(
          previous.token === token ? previous.value : createInitialState(),
        ),
      }));
    }

    function scheduleRetry() {
      if (disposed || getAccessToken() !== token || retryTimer !== undefined) {
        return;
      }

      retryTimer = setTimeout(() => {
        retryTimer = undefined;

        void startConnection();
      }, INITIAL_RETRY_DELAY);
    }

    async function startConnection() {
      if (disposed || getAccessToken() !== token) {
        return;
      }

      updateState((previous) => ({
        ...previous,

        status: "connecting",

        error: null,
      }));

      try {
        await connection.start();

        if (disposed || getAccessToken() !== token) {
          await connection.stop();

          return;
        }

        updateState((previous) => ({
          ...previous,

          status: "connected",

          error: null,
        }));
      } catch {
        updateState((previous) => ({
          ...previous,

          status: "error",

          error: "Unable to connect to the live reading service.",
        }));

        scheduleRetry();
      }
    }

    function handleReadings(payload: unknown) {
      if (!Array.isArray(payload)) {
        return;
      }

      const incoming = payload.filter(isValidReading);

      if (incoming.length === 0) {
        return;
      }

      updateState((previous) => ({
        ...previous,

        readings: mergeReadings(previous.readings, incoming),

        latestByMeter: mergeLatestReadings(previous.latestByMeter, incoming),

        lastSyncedAt: new Date().toISOString(),

        error: null,
      }));
    }

    connection.on(METER_READINGS_EVENT, handleReadings);

    connection.onreconnecting(() => {
      updateState((previous) => ({
        ...previous,

        status: "reconnecting",

        error: null,
      }));
    });

    connection.onreconnected(() => {
      updateState((previous) => ({
        ...previous,

        status: "connected",

        error: null,
      }));
    });

    connection.onclose(() => {
      updateState((previous) => ({
        ...previous,

        status: "disconnected",
      }));

      scheduleRetry();
    });

    void startConnection();

    return () => {
      disposed = true;

      if (retryTimer !== undefined) {
        clearTimeout(retryTimer);
      }

      connection.off(METER_READINGS_EVENT, handleReadings);

      void connection.stop().catch(() => {
        // Connection is being disposed.
      });
    };
  }, [enabled, token]);

  if (!enabled || !token || ownedState.token !== token) {
    return createInitialState();
  }

  return ownedState.value;
}
