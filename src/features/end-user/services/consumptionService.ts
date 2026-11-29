import API from "../../../services/http";
import type { DailyData, MonthlyData, WeeklyData } from "../types/consumption";

import { getCollection, getList } from "../../../services/api";

import type { Meter, BillDay } from "../../../shared/types/models";

import type { ListQuery } from "../../../shared/types/api";

import type { ConsumptionRange, ConsumptionSeries } from "../types/consumption";

export async function getConsumptionSeries(
  meterId: string,
  range: ConsumptionRange,
  signal?: AbortSignal,
) {
  const response = await API.get<ConsumptionSeries[]>("/chartSeries", {
    params: {
      scope: "meter",
      scopeId: meterId,
      range,
    },
    signal,
  });

  return response.data[0]?.points ?? [];
}
export const getDailyConsumption = () => API.get<DailyData[]>("/dailyData");
export const getWeeklyConsumption = () => API.get<WeeklyData[]>("/weeklyData");
export const getMonthlyConsumption = () =>
  API.get<MonthlyData[]>("/monthlyData");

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
