import API from "../../../services/http";

import type {
  Zone,
  Meter,
  Customer,
  ZoneAlert,
  ZoneSettings,
  ZoneChartSeries,
} from "../types/zone";

import type {
  PaginatedResponse,
  BillDay,
} from "../../end-user/types/consumer";

export interface TableQuery {
  page: number;
  pageSize: number;
  search?: string;
  status?: string;
  sort?: string;
  severity?: string;
}

export async function getZone(
  zoneId: string,
  signal?: AbortSignal
) {
  const response = await API.get<Zone>(
    `/zones/${zoneId}`,
    { signal }
  );

  return response.data;
}

export async function getZoneMeters(
  zoneId: string,
  query: TableQuery,
  signal?: AbortSignal
) {
  const response = await API.get<
    PaginatedResponse<Meter>
  >("/meters", {
    params: {
      zoneId,
      _page: query.page,
      _per_page: query.pageSize,
      _sort: query.sort ?? "meterNumber",

      ...(query.status && {
        status: query.status,
      }),

      ...(query.search && {
        "meterNumber:contains": query.search,
      }),
    },
    signal,
  });

  return response.data;
}

export async function getMeterById(
  zoneId: string,
  meterId: string,
  signal?: AbortSignal
) {
  const response = await API.get<Meter[]>(
    "/meters",
    {
      params: {
        id: meterId,
        zoneId,
      },
      signal,
    }
  );

  return response.data[0] ?? null;
}

export async function getZoneCustomers(
  zoneId: string,
  query: TableQuery,
  signal?: AbortSignal
) {
  const response = await API.get<
    PaginatedResponse<Customer>
  >("/users", {
    params: {
      zoneId,
      role: "User",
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
  signal?: AbortSignal
) {
  const response = await API.get<Meter[]>(
    "/meters",
    {
      params: {
        zoneId,
        ownerId: customerId,
      },
      signal,
    }
  );

  return response.data;
}

export async function getZoneAlerts(
  zoneId: string,
  query: TableQuery,
  signal?: AbortSignal
) {
  const response = await API.get<
    PaginatedResponse<ZoneAlert>
  >("/alerts", {
    params: {
      zoneId,
      _page: query.page,
      _per_page: query.pageSize,
      _sort: "-createdAt",

      ...(query.status && {
        status: query.status,
      }),

      ...(query.severity && {
        severity: query.severity,
      }),
    },
    signal,
  });

  return response.data;
}

export async function getZoneSettings(
  zoneId: string,
  signal?: AbortSignal
) {
  const response = await API.get<ZoneSettings[]>(
    "/settings",
    {
      params: { zoneId },
      signal,
    }
  );

  return response.data[0] ?? null;
}

export async function getZoneConsumption(
  zoneId: string,
  range: "week" | "month",
  meterId?: string,
  signal?: AbortSignal
) {
  const response = await API.get<
    ZoneChartSeries[]
  >("/chartSeries", {
    params: {
      zoneId,
      range,

      ...(meterId
        ? { meterId }
        : { meterId: "all" }),
    },
    signal,
  });

  return response.data[0]?.points ?? [];
}

export async function getRecentReadings(
  meterId: string,
  page: number,
  pageSize: number,
  signal?: AbortSignal
) {
  const response = await API.get<
    PaginatedResponse<BillDay>
  >("/billDays", {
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
  signal?: AbortSignal
) {
  const response = await API.get<Meter[]>(
    "/meters",
    {
      params: {
        zoneId,
        _sort: "meterNumber",
      },
      signal,
    }
  );

  return response.data;
}

export async function getZoneCustomerOptions(
  zoneId: string,
  signal?: AbortSignal
) {
  const response = await API.get<Customer[]>(
    "/users",
    {
      params: {
        zoneId,
        role: "User",
        _sort: "name",
      },
      signal,
    }
  );

  return response.data;
}

export async function getZoneDashboard(
  zoneId: string,
  signal?: AbortSignal
) {
  const [zone, activeMeters, alerts, points] =
    await Promise.all([
      getZone(zoneId, signal),

      getZoneMeters(
        zoneId,
        {
          page: 1,
          pageSize: 1,
          status: "Active",
        },
        signal
      ),

      getZoneAlerts(
        zoneId,
        {
          page: 1,
          pageSize: 1,
          status: "Pending",
        },
        signal
      ),

      getZoneConsumption(
        zoneId,
        "month",
        undefined,
        signal
      ),
    ]);

  const total = points.reduce(
    (sum, point) => sum + point.units,
    0
  );

  const average = points.length
    ? total / points.length
    : 0;

  const hasPrevious =
    points.length > 0 &&
    points.every(
      point => point.previousUnits !== undefined
    );

  const previousTotal = points.reduce(
    (sum, point) =>
      sum + (point.previousUnits ?? 0),
    0
  );

  const change =
    hasPrevious && previousTotal > 0
      ? ((total - previousTotal) /
          previousTotal) * 100
      : null;

  return {
    zone,
    activeMeters: activeMeters.items,
    pendingAlerts: alerts.items,
    average,
    change,
  };
}