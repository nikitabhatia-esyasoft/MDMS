export interface LiveMeterOption {
  id: string;

  meterNumber: string;

  zoneId: string;

  tariffCategory: string;

  isActive: boolean;

  lastReading: number;

  lastReadingAt: string | null;
}

export interface LiveMonitoringPoint {
  meterId: string;

  meterNumber: string;

  zoneId: string;

  timestamp: string;

  consumptionKwh: number;

  cumulativeReading: number | null;

  powerKw: number | null;

  isSimulated: boolean | null;

  isSpike: boolean | null;
}

export interface LiveMonitoringResponse {
  meter: LiveMeterOption;

  readings: LiveMonitoringPoint[];

  serverTime: string;

  windowMinutes: number;

  limit: number;
}

export type MonitoringStatus =
  | "live"
  | "polling"
  | "connecting"
  | "stale"
  | "inactive"
  | "waiting"
  | "offline";
