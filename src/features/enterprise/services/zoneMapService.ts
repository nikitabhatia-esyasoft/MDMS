import API from "../../../services/http";

export interface ZoneMapPoint {
  zoneId: string;
  zoneName: string;
  location: string;
  latitude: number;
  longitude: number;
  isActive: boolean;
  userCount: number;
  activeUserCount: number;
  monthlyConsumption: number | null;
  readingCount: number;
  criticalAlerts: number;
}

export interface ZoneMapResult {
  month: string;
  zones: ZoneMapPoint[];
}

export async function getZoneMap(
  month: string,
  signal?: AbortSignal,
): Promise<ZoneMapResult> {
  const response = await API.get<ZoneMapResult>("/analytics/zone-map", {
    params: { month },
    signal,
    timeout: 60000,
  });

  return response.data;
}
