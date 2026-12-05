import API from "../../../services/http";

export type HeatmapRange =
  | "month"
  | "year";

export interface HeatmapCell {
  date: string;
  units: number | null;
  readingCount: number;
}

export interface HeatmapZone {
  zoneId: string;
  zoneName: string;
  totalUnits: number | null;
  readingCount: number;
  cells: HeatmapCell[];
}

export interface HeatmapResult {
  range: HeatmapRange;
  year: number;
  month: number | null;
  maxCellUnits: number;
  totalUnits: number;
  buckets: string[];
  zones: HeatmapZone[];
}

export async function getZoneHeatmap(
  range: HeatmapRange,
  year: number,
  month: number,
  signal?: AbortSignal,
): Promise<HeatmapResult> {
  const response =
    await API.get<HeatmapResult>(
      "/analytics/heatmap",
      {
        params: {
          range,
          year,
          month:
            range === "month"
              ? month
              : undefined,
        },

        signal,

        timeout: 60000,
      },
    );

  return response.data;
}