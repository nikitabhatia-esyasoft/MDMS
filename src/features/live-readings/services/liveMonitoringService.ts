import API from "../../../services/http";

import type {
  LiveMeterOption,
  LiveMonitoringResponse,
} from "../types/liveMonitoring";

export async function getLiveMeterOptions(
  search = "",
  signal?: AbortSignal,
): Promise<LiveMeterOption[]> {
  const response = await API.get<LiveMeterOption[]>("/live-monitoring/meters", {
    params: {
      search: search || undefined,
    },

    signal,
  });

  return response.data;
}

export async function getRecentMeterReadings(
  meterId: string,
  minutes = 15,
  limit = 120,
  signal?: AbortSignal,
): Promise<LiveMonitoringResponse> {
  const response = await API.get<LiveMonitoringResponse>(
    `/live-monitoring/meters/${encodeURIComponent(meterId)}/readings`,
    {
      params: {
        minutes,
        limit,
      },

      signal,
    },
  );

  return response.data;
}
