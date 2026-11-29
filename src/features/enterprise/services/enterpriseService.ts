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
  ChartSeries,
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
export interface ZoneUsage {
  zone: string;
  current: number;
  previous: number | null;
}

export interface UserStatusSnapshot {
  id: string;
  year: number;
  active: number;
  deactivated: number;
}

export function getUserStatusHistory(signal?: AbortSignal) {
  return getCollection<UserStatusSnapshot>("/userStatusHistory", { _sort: "-year" }, signal);
}

export function getZoneAdmins(signal?: AbortSignal) {
  return getCollection<User>("/users", { role: "zone", _sort: "name" }, signal);
}

export async function getZoneUsage(
  range: "week" | "month" | "year",
  signal?: AbortSignal,
  average = false,
): Promise<ZoneUsage[]> {
  const [zones, series] = await Promise.all([
    getZoneOptions(signal),
    getCollection<ChartSeries>("/chartSeries", { scope: "zone", range }, signal),
  ]);
  return zones.flatMap(zone => {
    const points = series.find(item => item.scopeId === zone.id)?.points;
    if (!points?.length) return [];
    const divisor = average ? points.length : 1;
    return [{
      zone: zone.name,
      current: points.reduce((sum, point) => sum + point.units, 0) / divisor,
      previous: points.every(point => point.previousUnits != null)
        ? points.reduce((sum, point) => sum + (point.previousUnits ?? 0), 0) / divisor
        : null,
    }];
  });
}

export function getMonthlyZoneUsage(signal?: AbortSignal) {
  return getZoneUsage("month", signal);
}

export async function getEnterpriseDashboard(signal?: AbortSignal) {
  const [zones, meters, criticalAlerts, usage] = await Promise.all([
    getEnterpriseZones({ pageSize: 1 }, signal),
    getEnterpriseMeters({ pageSize: 1 }, signal),
    getEnterpriseAlerts({ pageSize: 5, filters: { severity: "Critical" } }, signal),
    getZoneUsage("month", signal, true),
  ]);
  return { zones: zones.items, meters: meters.items, criticalAlerts, usage };
}

export async function getZoneDetails(zoneId: string, signal?: AbortSignal) {
  const [zone, meters, users] = await Promise.all([
    getById<Zone>("/zones", zoneId, signal),
    getEnterpriseMeters({ pageSize: 1, filters: { zoneId } }, signal),
    getEnterpriseUsers({ pageSize: 1, filters: { zoneId, role: "user" } }, signal),
  ]);
  return { zone, meters, users };
}
