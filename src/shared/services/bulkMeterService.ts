import API from '../../services/http'

export interface BulkDeactivateResult {
  requested: number;
  deactivated: number;
  alreadyInactive: number;
}

export async function bulkDeactivateMeters(
  meterIds: string[],
) {
  const response =
    await API.post<BulkDeactivateResult>(
      "/meters/bulk/deactivate",
      { meterIds },
    );

  return response.data;
}