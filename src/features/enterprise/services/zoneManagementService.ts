import API from "../../../services/http";

export interface ZoneDetailsInput {
  name: string;
  location: string;
  pincode: string;
  description: string;
  latitude: number;
  longitude: number;
}

export interface CreateZoneInput
  extends ZoneDetailsInput {
  adminName: string;
  adminEmail: string;
  adminPhone: string;
}

export interface ZoneWriteResult {
  id: string;
  message: string;
  credentialsEmailAccepted: boolean | null;
  affectedMeters: number;
}

export async function createZone(
  data: CreateZoneInput,
): Promise<ZoneWriteResult> {
  const response = await API.post<ZoneWriteResult>(
    "/zones",
    data,
    {
      timeout: 150000,
    },
  );

  return response.data;
}

export async function updateZone(
  id: string,
  data: ZoneDetailsInput,
): Promise<ZoneWriteResult> {
  const response = await API.put<ZoneWriteResult>(
    `/zones/${encodeURIComponent(id)}`,
    data,
  );

  return response.data;
}

export async function setZoneStatus(
  id: string,
  isActive: boolean,
  expectedActiveMeters?: number,
): Promise<ZoneWriteResult> {
  const response = await API.patch<ZoneWriteResult>(
    `/zones/${encodeURIComponent(id)}/status`,
    {
      isActive,
      expectedActiveMeters,
    },
  );

  return response.data;
}