export interface Zone {
  id: string;
  name: string;
  adminId: string;
  location: string;
  pincode: string;
  description: string;
  status: "Active" | "Inactive";
}

export interface Meter {
  id: string;
  meterNumber: string;
  ownerId: string;
  ownerName: string;
  zoneId: string;
  address: string;
  status: "Active" | "Inactive" | "Deactivated";
  installedDate: string;
  tariffCategory: string;
  lastReading: number;
  lastSyncedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  zoneId: string;
  role: string;
  meterCount: number;
  status: "Active" | "Inactive";
}

export interface ZoneAlert {
  id: string;
  zoneId: string;
  meterId: string;
  title: string;
  message: string;
  severity: "Critical" | "Warning" | "Info";
  status: "Pending" | "Resolved";
  createdAt: string;
}

export interface ZoneSettings {
  id: string;
  zoneId: string;
  highConsumptionThreshold: number;
  lowConsumptionThreshold: number;
  abnormalReadingFrequency: number;
  inactiveMeterDuration: number;
  emailNotifications: boolean;
  smsNotifications: boolean;
}

export interface MeterFormData {
  meterNumber: string;
  ownerId: string;
  address: string;
  tariffCategory: string;
  installedDate: string;
}

export interface ZoneConsumptionPoint {
  label: string;
  units: number;
  previousUnits?: number;
}

export interface ZoneChartSeries {
  id: string;
  zoneId: string;
  meterId?: string;
  range: "week" | "month";
  points: ZoneConsumptionPoint[];
}