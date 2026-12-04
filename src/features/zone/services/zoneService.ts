import API from "../../../services/http";

import type {
  Zone,
  Meter,
  Customer,
  ZoneAlert,
  ZoneSettings,
  ZoneChartSeries,
} from "../types/zone";

import type { PaginatedResponse, BillDay } from "../../end-user/types/consumer";

import {
  getConsumptionAnalytics,
} from "../../../shared/services/consumptionAnalyticsService";

export interface TableQuery {
  page: number;
  pageSize: number;
  search?: string;
  status?: string;
  sort?: string;
  severity?: string;
}

export async function getZone(zoneId: string, signal?: AbortSignal) {
  const response = await API.get<Zone>(`/zones/${zoneId}`, { signal });

  return response.data;
}

export async function getZoneMeters(
  zoneId: string,
  query: TableQuery,
  signal?: AbortSignal,
) {
  const response = await API.get<PaginatedResponse<Meter>>("/meters", {
    params: {
      zoneId,
      _page: query.page,
      _per_page: query.pageSize,
      _sort: query.sort ?? "id",

      ...(query.status && {
        status: query.status,
      }),

      ...(query.search && {
        "id:contains": query.search,
      }),
    },
    signal,
  });

  return response.data;
}

export async function getMeterById(
  zoneId: string,
  meterId: string,
  signal?: AbortSignal,
) {
  const response = await API.get<Meter[]>("/meters", {
    params: {
      id: meterId,
      zoneId,
    },
    signal,
  });

  return response.data[0] ?? null;
}

export async function getZoneCustomers(
  zoneId: string,
  query: TableQuery,
  signal?: AbortSignal,
) {
  const response = await API.get<PaginatedResponse<Customer>>("/users", {
    params: {
      zoneId,
      role: "user",
      _page: query.page,
      _per_page: query.pageSize,
      _sort: query.sort ?? "name",

      ...(query.search && {
        "name:contains": query.search,
      }),

      ...(query.status && {
        status: query.status,
      }),
    },
    signal,
  });

  return response.data;
}

export async function getCustomerMeters(
  zoneId: string,
  customerId: string,
  signal?: AbortSignal,
) {
  const response = await API.get<Meter[]>("/meters", {
    params: {
      zoneId,
      ownerId: customerId,
    },
    signal,
  });

  return response.data;
}

export async function getZoneAlerts(
  zoneId: string,
  query: TableQuery,
  signal?: AbortSignal,
) {
  const response =
    await API.get<PaginatedResponse<ZoneAlert>>(
      "/alerts",
      {
        params: {
          zoneId,

          _page: query.page,

          _per_page: query.pageSize,

          _sort: query.sort ?? "-createdAt",

          ...(query.status && {
            status: query.status,
          }),

          ...(query.severity && {
            severity: query.severity,
          }),

          ...(query.search && {
            "title:contains": query.search,
          }),
        },

        signal,
      },
    );

  return response.data;
}

export async function getZoneSettings(zoneId: string, signal?: AbortSignal) {
  const response = await API.get<ZoneSettings[]>("/settings", {
    params: { scope: "zone", zoneId },
    signal,
  });

  return response.data[0] ?? null;
}

export async function getZoneConsumption(
  zoneId: string,
  range: "day" | "week" | "month" | "year",
  meterId?: string,
  signal?: AbortSignal,
): Promise<ZoneChartSeries["points"]> {
  const result = await getConsumptionAnalytics(
    {
      range,
      zoneId,
      meterIds: meterId ? [meterId] : [],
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

export async function getRecentReadings(
  meterId: string,
  page: number,
  pageSize: number,
  signal?: AbortSignal,
) {
  const response = await API.get<PaginatedResponse<BillDay>>("/billDays", {
    params: {
      meterId,
      _page: page,
      _per_page: pageSize,
      _sort: "-date",
    },
    signal,
  });

  return response.data;
}

export async function getZoneMeterOptions(
  zoneId: string,
  signal?: AbortSignal,
) {
  const response = await API.get<Meter[]>("/meters", {
    params: {
      zoneId,
      _sort: "id",
    },
    signal,
  });

  return response.data;
}

export async function getZoneCustomerOptions(
  zoneId: string,
  signal?: AbortSignal,
) {
  const response = await API.get<Customer[]>("/users", {
    params: {
      zoneId,
      role: "user",
      _sort: "name",
    },
    signal,
  });

  return response.data;
}

export async function getZoneDashboard(
  zoneId: string,
  signal?: AbortSignal,
) {
  const [
    zone,
    activeMeters,
    alerts,
    analytics,
  ] = await Promise.all([
    getZone(zoneId, signal),

    getZoneMeters(
      zoneId,
      {
        page: 1,
        pageSize: 1,
        status: "Active",
      },
      signal,
    ),

    getZoneAlerts(
      zoneId,
      {
        page: 1,
        pageSize: 1,
        status: "Open",
      },
      signal,
    ),

    getConsumptionAnalytics(
      {
        range: "month",
        zoneId,
      },
      signal,
    ),
  ]);

  const current = analytics.points.filter(
    point => point.readingCount > 0,
  );

  const previous = analytics.points.filter(
    point => point.previousReadingCount > 0,
  );

  const total = current.reduce(
    (sum, point) => sum + point.units,
    0,
  );

  const previousTotal = previous.reduce(
    (sum, point) =>
      sum + (point.previousUnits ?? 0),
    0,
  );

  const average = current.length
    ? total / current.length
    : null;

  const previousAverage = previous.length
    ? previousTotal / previous.length
    : null;

  const change =
    average !== null &&
    previousAverage !== null &&
    previousAverage > 0
      ? (
          (average - previousAverage) /
          previousAverage
        ) * 100
      : null;

  return {
    zone,
    activeMeters: activeMeters.items,
    openAlerts: alerts.items,
    average,
    change,
  };
}
