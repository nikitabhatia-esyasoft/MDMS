import { getReadingComparison } from "../../../shared/utils/dateRange";
import type { ReadingRange } from "../../../shared/utils/dateRange";

import { getCollection, getList } from "../../../services/api";

import type { Meter, BillDay } from "../../../shared/types/models";

import type { ListQuery } from "../../../shared/types/api";

import type { ConsumptionRange, ConsumptionPoint } from "../types/consumption";
export function getConsumptionSeries(
  meterId: string,
  range: ConsumptionRange,
  signal?: AbortSignal,
): Promise<ConsumptionPoint[]> {
  void meterId;
  void range;
  void signal;

  return Promise.resolve([]);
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
  const page = await getList<BillDay>(
    "/billDays",
    {
      filters: { meterId },
      pageSize: 1,
      sort: { key: "date", direction: "desc" },
    },
    signal,
  );
  return page.data[0]?.date;
}

export async function getReadingComparisonSeries(
  meterId: string,
  range: ReadingRange,
  date: string,
  signal?: AbortSignal,
) {
  const periods = getReadingComparison(range, date);
  const load = ({ from, to }: { from: string; to: string }) =>
    getCollection<BillDay>(
      "/billDays",
      { meterId, "date:gte": from, "date:lte": to, _sort: "date" },
      signal,
    );
  const [current, previous] = await Promise.all([
    load(periods.current),
    load(periods.previous),
  ]);
  const dayOffset = (value: string, start: string) =>
    (Date.parse(value) - Date.parse(start)) / 86400000;
  const prior = new Map(
    previous.map((row) => [
      dayOffset(row.date, periods.previous.from),
      row.consumption,
    ]),
  );
  return current.map((row) => ({
    label: row.date.slice(5),
    units: row.consumption,
    previousUnits: prior.get(dayOffset(row.date, periods.current.from)),
  }));
}
