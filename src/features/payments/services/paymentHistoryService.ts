import API from "../../../services/http";

import type {
  PaymentHistoryItem,
  PaymentHistoryQuery,
  PaymentHistoryResponse,
  ReceiptVerificationResponse,
} from "../types/paymentHistory";

export async function getPaymentHistory(
  query: PaymentHistoryQuery,
  signal?: AbortSignal,
): Promise<PaymentHistoryResponse> {
  const response = await API.get<PaymentHistoryResponse>("/payments/history", {
    params: query,
    signal,
  });

  return response.data;
}

export async function getPaymentDetails(
  paymentId: string,
  signal?: AbortSignal,
): Promise<PaymentHistoryItem> {
  const response = await API.get<PaymentHistoryItem>(
    `/payments/history/${encodeURIComponent(paymentId)}`,
    { signal },
  );

  return response.data;
}

export async function getBillReceiptAvailability(
  billId: string,
  signal?: AbortSignal,
): Promise<{ available: boolean }> {
  const response = await API.get<{ available: boolean }>(
    `/payments/bills/${encodeURIComponent(billId)}/receipt-availability`,
    { signal },
  );

  return response.data;
}

export async function verifyReceipt(
  receiptNumber: string,
  signal?: AbortSignal,
): Promise<ReceiptVerificationResponse> {
  const response = await API.get<ReceiptVerificationResponse>(
    `/receipts/verify/${encodeURIComponent(receiptNumber)}`,
    { signal },
  );

  return response.data;
}
