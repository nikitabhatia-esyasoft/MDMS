import API from "../../../services/http";

export type SmsOutcome = "queued" | "skipped" | "failed" | "unknown";

export interface SmsSendResult {
  outcome: SmsOutcome;

  message: string;

  deliveryId: string | null;

  providerMessageId: string | null;

  statusRecorded: boolean;
}

export async function sendTestSms(
  signal?: AbortSignal,
): Promise<SmsSendResult> {
  const response = await API.post<SmsSendResult>(
    "/profile/sms/test",
    undefined,
    {
      signal,
      timeout: 45000,
    },
  );

  return response.data;
}
