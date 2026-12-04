import {
  getConsumptionAnalytics,
} from "../../../shared/services/consumptionAnalyticsService";
import type { ReadingRange } from "../../../shared/utils/dateRange";

import { getCollection, getList } from "../../../services/api";

import type { Meter, BillDay } from "../../../shared/types/models";

import type { ListQuery } from "../../../shared/types/api";

import type { ConsumptionRange, ConsumptionPoint } from "../types/consumption";
export async function getConsumptionSeries(
  meterId: string,
  range: ConsumptionRange,
  signal?: AbortSignal,
): Promise<ConsumptionPoint[]> {
  const result = await getConsumptionAnalytics(
    {
      range,
      meterIds: [meterId],
    },
    signal,
  );

  return result.points.map(point => ({
    label: point.label,
    units: point.units,
    previousUnits:
      point.previousUnits ?? undefined,
  }));
}

export function getUserMeters(userId: string, signal?: AbortSignal) {
  return getCollection<Meter>("/meters", { ownerId: userId }, signal);
}

export function getMeterReadings(
  meterId: string,
  query: ListQuery = {},
  signal?: AbortSignal,
) {
  return getList<BillDay>(
    "/billDays",
    {
      ...query,

      sort: query.sort ?? {
        key: "date",
        direction: "desc",
      },

      filters: {
        ...query.filters,
        meterId,
      },
    },
    signal,
  );
}

export async function getLatestReadingDate(
  meterId: string,
  signal?: AbortSignal,
) {
  const result = await getConsumptionAnalytics(
    {
      range: "day",
      meterIds: [meterId],
    },
    signal,
  );

  return result.referenceDate;
}

export async function getReadingComparisonSeries(
  meterId: string,
  range: ReadingRange,
  date: string,
  signal?: AbortSignal,
) {
  const result = await getConsumptionAnalytics(
    {
      range,
      date,
      meterIds: [meterId],
    },
    signal,
  );

  const hasData = result.points.some(
    point =>
      point.readingCount > 0 ||
      point.previousReadingCount > 0,
  );

  if (!hasData) return [];

  return result.points.map(point => ({
    label: point.label,

    units: point.readingCount > 0
      ? point.units
      : null,

    previousUnits: point.previousReadingCount > 0
      ? point.previousUnits
      : null,
  }));
}
