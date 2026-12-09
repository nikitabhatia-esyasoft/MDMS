import type { Role } from "./role";

export type EntityStatus = "Active" | "Deactivated";

export type BillStatus = "Paid" | "Pending" | "Overdue";

export type AlertSeverity =
  | "Low"
  | "Medium"
  | "High"
  | "Critical"
  | "Info"
  | "Warning";

export type AlertStatus = "Open" | "Acknowledged" | "Resolved";

export type TariffCategory = "Residential" | "Commercial";

export type NotificationType =
  | "bill_generated"
  | "payment_due"
  | "payment_received"
  | "high_consumption"
  | "maintenance"
  | "general"
  | "bill"
  | "alert"
  | "account";

export interface Zone {
  id: string;
  name: string;
  adminId: string | null;
  adminName: string;
  location: string;
  pincode: string;
  description: string;
  status: EntityStatus;
  totalMeters: number;
  activeMeters: number;
  latitude: number;
  longitude: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  zoneId: string | null;
  status: EntityStatus;
  meterCount: number;
}

export interface Meter {
  id: string;
  ownerId: string;
  ownerName: string;
  zoneId: string;
  zoneName: string;
  address: string;
  status: EntityStatus;
  installedDate: string;
  tariffCategory: TariffCategory;
  tariffRate: number;
  lastReading: number;
  lastSynced: string | null;
}

export interface Bill {
  id: string;
  meterId: string;
  userId: string;
  zoneId: string;
  month: string;
  generatedDate: string;
  dueDate: string;
  consumption: number;
  amount: number;
  status: BillStatus;
  paidDate: string | null;
}

export interface BillDay {
  id: string;
  billId: string;
  meterId: string;
  date: string;
  reading: number;
  consumption: number;
  cost: number;
  notes: string;
}

export interface ChartPoint {
  label: string;
  units: number;
  previousUnits?: number;
}

export interface ChartSeries {
  id: string;
  scope: "user" | "meter" | "zone" | "enterprise";
  scopeId: string;
  range: "day" | "week" | "month" | "year";
  points: ChartPoint[];
}

export interface Alert {
  id: string;
  zoneId: string;
  zoneName: string;
  meterId: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  status: AlertStatus;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface AuditLog {
  id: string;

  timestamp: string;

  userId: string | null;

  userName: string;

  zoneId: string | null;

  action: string;

  resource: string;

  resourceId: string;

  description: string;

  status: "Success" | "Failed";

  oldValues: string | null;

  newValues: string | null;
}

export interface ZoneSettings {
  id: string;
  scope: "zone";
  zoneId: string;
  highConsumptionThreshold: number;
  lowConsumptionThreshold: number;
  abnormalReadingFrequency: number;
  inactiveMeterDays: number;
  emailNotifications: boolean;
  smsNotifications: boolean;
}

export interface EnterpriseSettings {
  id: string;
  scope: "enterprise";
  dataRetentionMonths: number;
  auditRetentionMonths: number;
  autoLogoutMinutes: number;
  passwordResetExpiryMinutes: number;
  timezone: string;
  language: string;
  currency: string;
  emailNotifications: boolean;
  smsNotifications: boolean;
}

export interface UserSettings {
  id: string;
  scope: "user";
  userId: string;
  emailNotifications: boolean;
  smsNotifications: boolean;
}

export type Settings = ZoneSettings | EnterpriseSettings | UserSettings;
