export interface DailyData {
  id: string;
  date: string;
  units: number;
}

export interface WeeklyData {
  id: string;
  month: string;
  units: number;
}

export interface MonthlyData {
  id: string;
  month: string;
  units: number;
}

export type ConsumptionRange = "day" | "week" | "month" | "year";

export interface ConsumptionPoint {
  label: string;
  units: number;
  previousUnits?: number;
}

export interface ConsumptionSeries {
  id: string;
  scope: string;
  scopeId: string;
  range: ConsumptionRange;
  points: ConsumptionPoint[];
}
