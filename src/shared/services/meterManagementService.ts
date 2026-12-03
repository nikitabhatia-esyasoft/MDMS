import API from "../../services/http";

export interface MeterDetailsInput {
  ownerId: string;
  address: string;
  tariffCategory: string;
  tariffRate: number;
  installedDate: string;
}

export interface CreateMeterInput extends MeterDetailsInput {
  meterNumber: string;
}

export interface MeterWriteResult {
  id: string;
  message: string;
}

export async function createMeter(
  data: CreateMeterInput,
): Promise<MeterWriteResult> {
  const response = await API.post<MeterWriteResult>("/meters", data);

  return response.data;
}

export async function updateMeter(
  id: string,
  data: MeterDetailsInput,
): Promise<MeterWriteResult> {
  const response = await API.put<MeterWriteResult>(
    `/meters/${encodeURIComponent(id)}`,
    data,
  );

  return response.data;
}

export async function setMeterStatus(
  id: string,
  isActive: boolean,
): Promise<MeterWriteResult> {
  const response = await API.patch<MeterWriteResult>(
    `/meters/${encodeURIComponent(id)}/status`,
    {
      isActive,
    },
  );

  return response.data;
}
