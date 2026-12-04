import API from "../../services/http";

import type {
  TimeRange,
} from "../components/TimeRangeToggle";

export interface ConsumptionRequest {
  range: TimeRange;
  date?: string;
  zoneId?: string;
  meterIds?: string[];
}

export interface AnalyticsPoint {
  label: string;
  units: number;
  readingCount: number;
  previousUnits: number | null;
  previousReadingCount: number;
}

export interface ZoneConsumptionSummary {
  zoneId: string;
  zoneName: string;
  current: number;
  previous: number | null;
  readingCount: number;
  previousReadingCount: number;
  recordedBuckets: number;
}

export interface ConsumptionResult {
  range: TimeRange;
  referenceDate: string;
  from: string;
  to: string;
  points: AnalyticsPoint[];
  zones: ZoneConsumptionSummary[];
}

export async function getConsumptionAnalytics(
  request: ConsumptionRequest,
  signal?: AbortSignal,
) {
  const response =
    await API.post<ConsumptionResult>(
      "/analytics/consumption",
      {
        ...request,
        meterIds: request.meterIds ?? [],
      },
      {
        signal,
        timeout: 60000,
      },
    );

  return response.data;
}