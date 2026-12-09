import type {
  LiveMonitoringPoint,
} from "../types/liveMonitoring";

export const MAX_MONITORING_POINTS = 120;

export function mergeMonitoringReadings(
  previous: LiveMonitoringPoint[],
  incoming: LiveMonitoringPoint[],
  meterId: string,
  windowMinutes: number,
  now = Date.now(),
): LiveMonitoringPoint[] {
  const unique =
    new Map<string, LiveMonitoringPoint>();

  const cutoff =
    now - windowMinutes * 60_000;

  for (const reading of [
    ...previous,
    ...incoming,
  ]) {
    if (reading.meterId !== meterId) {
      continue;
    }

    const timestamp =
      Date.parse(reading.timestamp);

    if (
      !Number.isFinite(timestamp) ||
      timestamp < cutoff
    ) {
      continue;
    }

    const key =
      `${reading.meterId}:${timestamp}`;

    const existing = unique.get(key);

    unique.set(key, {
      ...reading,

      powerKw:
        reading.powerKw ??
        existing?.powerKw ??
        null,

      isSimulated:
        reading.isSimulated ??
        existing?.isSimulated ??
        null,

      isSpike:
        reading.isSpike ??
        existing?.isSpike ??
        null,

      cumulativeReading:
        reading.cumulativeReading ??
        existing?.cumulativeReading ??
        null,
    });
  }

  return Array.from(unique.values())
    .sort(
      (a, b) =>
        Date.parse(a.timestamp) -
        Date.parse(b.timestamp),
    )
    .slice(-MAX_MONITORING_POINTS);
}