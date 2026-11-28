import {
  getList,
  getById,
  getCollection,
} from "../../../services/api";

import type {
  Zone,
  Meter,
  User,
  Alert,
  AuditLog,
  EnterpriseSettings,
} from "../../../shared/types/models";

import type {
  ListQuery,
} from "../../../shared/types/api";

export function getEnterpriseZones(
  query: ListQuery = {},
  signal?: AbortSignal
) {
  return getList<Zone>(
    "/zones",
    query,
    signal
  );
}

export function getZoneOptions(
  signal?: AbortSignal
) {
  return getCollection<Zone>(
    "/zones",
    {},
    signal
  );
}

export function getEnterpriseMeters(
  query: ListQuery = {},
  signal?: AbortSignal
) {
  return getList<Meter>(
    "/meters",
    query,
    signal
  );
}

export function getEnterpriseUsers(
  query: ListQuery = {},
  signal?: AbortSignal
) {
  return getList<User>(
    "/users",
    query,
    signal
  );
}

export function getEnterpriseAlerts(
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
    },
    signal
  );
}

export function getAuditLogs(
  query: ListQuery = {},
  signal?: AbortSignal
) {
  return getList<AuditLog>(
    "/auditLogs",
    {
      ...query,
      sort: query.sort ?? {
        key: "timestamp",
        direction: "desc",
      },
    },
    signal
  );
}

export function getEnterpriseSettings(
  signal?: AbortSignal
) {
  return getById<EnterpriseSettings>(
    "/settings",
    "SET-ENTERPRISE",
    signal
  );
}