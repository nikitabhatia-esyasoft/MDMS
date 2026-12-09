import API from "../../../services/http";
import type {
  CommandAnalytics,
  RetryBulkCommandRequest,
  RetryBulkCommandResponse,
} from "../types/advancedCommands";

export async function retryBulkCommands(
  requestId: string,
  commandIds: string[] | null,
  idempotencyKey: string,
): Promise<RetryBulkCommandResponse> {
  const body: RetryBulkCommandRequest = { commandIds };
  const response = await API.post<RetryBulkCommandResponse>(
    `/bulk-commands/${encodeURIComponent(requestId)}/retry`,
    body,
    { headers: { "Idempotency-Key": idempotencyKey } },
  );
  return response.data;
}

export async function getCommandAnalytics(
  requestId: string,
  signal?: AbortSignal,
): Promise<CommandAnalytics> {
  const response = await API.get<CommandAnalytics>(
    `/bulk-commands/${encodeURIComponent(requestId)}/analytics`,
    { signal },
  );
  return response.data;
}

export async function downloadCommandCsv(requestId: string): Promise<void> {
  const response = await API.get<Blob>(
    `/bulk-commands/${encodeURIComponent(requestId)}/export`,
    { responseType: "blob" },
  );
  const url = URL.createObjectURL(response.data);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `bulk-commands-${requestId}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
