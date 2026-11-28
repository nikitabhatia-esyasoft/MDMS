import API from "../../../services/http";
import type { DailyData, MonthlyData, WeeklyData } from "../types/consumption";

import {
  getCollection,
  getList,
} from "../../../services/api";

import type {
  ChartSeries,
  Meter,
  BillDay,
} from "../../../shared/types/models";

import type {
  ListQuery,
} from "../../../shared/types/api";

import type {
  TimeRange,
} from "../../../shared/components/TimeRangeToggle";

export const getDailyConsumption = () => API.get<DailyData[]>("/dailyData");
export const getWeeklyConsumption = () => API.get<WeeklyData[]>("/weeklyData");
export const getMonthlyConsumption = () => API.get<MonthlyData[]>("/monthlyData");

export function getUserMeters(
  userId: string,
  signal?: AbortSignal
) {
  return getCollection<Meter>(
    "/meters",
    { ownerId: userId },
    signal
  );
}

export async function getConsumptionSeries(
  scope: ChartSeries["scope"],
  scopeId: string,
  range: TimeRange,
  signal?: AbortSignal
): Promise<ChartSeries | null> {
  const result =
    await getCollection<ChartSeries>(
      "/chartSeries",
      {
        scope,
        scopeId,
        range,
      },
      signal
    );

  return result[0] ?? null;
}

export function getMeterReadings(
  meterId: string,
  query: ListQuery = {},
  signal?: AbortSignal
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
    signal
  );
}


