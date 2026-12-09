export const PERMISSIONS = {
  CUSTOMERS_CREATE: "customers.create",

  CUSTOMERS_UPDATE: "customers.update",

  CUSTOMERS_STATUS: "customers.status",

  METERS_CREATE: "meters.create",

  METERS_UPDATE: "meters.update",

  METERS_DEACTIVATE: "meters.deactivate",

  METERS_EXPORT: "meters.export",

  IMPORTS_MANAGE: "imports.manage",

  ALERTS_MANAGE: "alerts.manage",

  REPORTS_GENERATE: "reports.generate",

  REPORTS_EXPORT: "reports.export",

  PAYMENTS_CREATE: "payments.create",

  ZONE_SETTINGS_UPDATE: "zone.settings.update",
} as const;

export type PermissionKey = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export type EditableRole = "user" | "zone";

export interface PermissionMatrixRow {
  key: PermissionKey;

  label: string;

  category: string;

  customerAllowed: boolean | null;

  zoneAllowed: boolean | null;

  enterpriseAllowed: boolean;
}

export interface PermissionChange {
  key: PermissionKey;

  isAllowed: boolean;
}

export interface PermissionUpdateResult {
  message: string;

  changedCount: number;
}

export const PERMISSIONS_CHANGED = "mdms:permissions-changed";
