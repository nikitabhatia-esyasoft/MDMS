import type {
  Alert,
  ChartSeries,
  Meter,
  User,
  Zone,
  ZoneSettings,
} from "../../../shared/types/models";

export type { Meter, Zone, ZoneSettings };
export type Customer = User;
export type ZoneAlert = Alert;
export type ZoneChartSeries = ChartSeries;

export interface MeterFormData {
  meterNumber: string;
  ownerId: string;
  address: string;
  tariffCategory: string;
  tariffRate: string;
  installedDate: string;
}
