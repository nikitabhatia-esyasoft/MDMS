import {
  getList,
  getById,
} from "../../../services/api";

import type {
  Meter,
  User,
  Zone,
  Alert,
  ZoneSettings,
} from "../../../shared/types/models";

import type {
  ListQuery,
} from "../../../shared/types/api";

export function getZoneDetails(
  zoneId: string,
  signal?: AbortSignal
) {
  return getById<Zone>(
    "/zones",
    zoneId,
    signal
  );
}

export function getZoneMeters(
  zoneId: string,
  query: ListQuery = {},
  signal?: AbortSignal
) {
  return getList<Meter>(
    "/meters",
    {
      ...query,
      filters: {
        ...query.filters,
        zoneId,
      },
    },
    signal
  );
}

export function getMeterDetails(
  meterId: string,
  signal?: AbortSignal
) {
  return getById<Meter>(
    "/meters",
    meterId,
    signal
  );
}

export function getZoneCustomers(
  zoneId: string,
  query: ListQuery = {},
  signal?: AbortSignal
) {
  return getList<User>(
    "/users",
    {
      ...query,
      filters: {
        ...query.filters,
        zoneId,
        role: "user",
      },
    },
    signal
  );
}

export function getCustomerDetails(
  userId: string,
  signal?: AbortSignal
) {
  return getById<User>(
    "/users",
    userId,
    signal
  );
}

export function getZoneAlerts(
  zoneId: string,
  query: ListQuery = {},
  signal?: AbortSignal
) {
  return getList<Alert>(
    "/alerts",
    {
      ...query,

      sort: query.sort ?? {
        key: "createdAt",
        direction: "desc",
      },

      filters: {
        ...query.filters,
        zoneId,
      },
    },
    signal
  );
}

export function getZoneSettings(
  zoneId: string,
  signal?: AbortSignal
) {
  return getById<ZoneSettings>(
    "/settings",
    `SET-${zoneId}`,
    signal
  );
}