export interface LiveMeterReading {
  meterId: string;

  meterNumber: string;

  zoneId: string;

  timestamp: string;

  consumptionKwh: number;

  cumulativeReading: number;

  powerKw: number;

  isSimulated: boolean;

  isSpike: boolean;
}

export type LiveConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "error";

export interface LiveMeterReadingState {
  status: LiveConnectionStatus;

  readings: LiveMeterReading[];

  latestByMeter: Record<string, LiveMeterReading>;

  lastSyncedAt: string | null;

  error: string | null;
}
