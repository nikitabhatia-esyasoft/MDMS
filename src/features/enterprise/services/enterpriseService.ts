import { getList, getById, getCollection } from "../../../services/api";

import type {
  Zone,
  Meter,
  User,
  Alert,
  AuditLog,
  EnterpriseSettings,
} from "../../../shared/types/models";

import {
  getAdminDashboardStats,
  getUserStatusSnapshots,
} from "../../../shared/services/dashboardService";

import type { ListQuery } from "../../../shared/types/api";

import { getConsumptionAnalytics } from "../../../shared/services/consumptionAnalyticsService";

export function getEnterpriseZones(
  query: ListQuery = {},
  signal?: AbortSignal,
) {
  return getList<Zone>("/zones", query, signal);
}

export function getZoneOptions(signal?: AbortSignal) {
  return getCollection<Zone>("/zones", {}, signal);
}

export function getEnterpriseMeters(
  query: ListQuery = {},
  signal?: AbortSignal,
) {
  return getList<Meter>("/meters", query, signal);
}

export function getEnterpriseUsers(
  query: ListQuery = {},
  signal?: AbortSignal,
) {
  return getList<User>("/users", query, signal);
}

export function getEnterpriseAlerts(
  query: ListQuery = {},
  signal?: AbortSignal,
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
    signal,
  );
}

export function getAuditLogs(query: ListQuery = {}, signal?: AbortSignal) {
  return getList<AuditLog>(
    "/auditLogs",
    {
      ...query,
      sort: query.sort ?? {
        key: "timestamp",
        direction: "desc",
      },
    },
    signal,
  );
}

export function getEnterpriseSettings(signal?: AbortSignal) {
  return getById<EnterpriseSettings>("/settings", "SET-ENTERPRISE", signal);
}
export interface ZoneUsage {
  zone: string;
  current: number | null;
  previous: number | null;
}
export interface UserStatusSnapshot {
  id: string;
  year: number;
  active: number;
  deactivated: number;
}

export function getUserStatusHistory(
  signal?: AbortSignal,
): Promise<UserStatusSnapshot[]> {
  return getUserStatusSnapshots(signal);
}

export function getZoneAdmins(signal?: AbortSignal) {
  return getCollection<User>("/users", { role: "zone", _sort: "name" }, signal);
}

export async function getZoneUsage(
  range: "day" | "week" | "month" | "year",
  signal?: AbortSignal,
  average = false,
): Promise<ZoneUsage[]> {
  const result = await getConsumptionAnalytics(
    {
      range,
    },
    signal,
  );

  return result.zones.map(zone => ({
    zone: zone.zoneName,

    current:
      zone.readingCount === 0
        ? null
        : average
          ? zone.current / zone.recordedBuckets
          : zone.current,

    previous:
      average
        ? null
        : zone.previous,
  }));
}

export function getMonthlyZoneUsage(signal?: AbortSignal) {
  return getZoneUsage("month", signal);
}

export async function getEnterpriseDashboard(signal?: AbortSignal) {
  const [stats, criticalAlerts, usage] = await Promise.all([
    getAdminDashboardStats(signal),

    getEnterpriseAlerts(
      {
        pageSize: 5,
        filters: {
          severity: "Critical",
          "status:ne": "Resolved",
        },
      },
      signal,
    ),

    getZoneUsage("month", signal, true),
  ]);

  return {
    stats,
    zones: stats.totalZones,
    meters: stats.totalMeters,
    criticalAlerts,
    usage,
  };
}

export async function getZoneDetails(zoneId: string, signal?: AbortSignal) {
  const [zone, meters, users] = await Promise.all([
    getById<Zone>("/zones", zoneId, signal),
    getEnterpriseMeters({ pageSize: 1, filters: { zoneId } }, signal),
    getEnterpriseUsers(
      { pageSize: 1, filters: { zoneId, role: "user" } },
      signal,
    ),
  ]);
  return { zone, meters, users };
}
