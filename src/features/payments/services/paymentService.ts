import API from "../../../services/http";

import type {
  CreatePaymentOrderRequest,
  PaymentOrderResponse,
  PaymentOrderStatusResponse,
} from "../types/payment";

export async function createPaymentOrder(
  billId: string,
  signal?: AbortSignal,
): Promise<PaymentOrderResponse> {
  const request: CreatePaymentOrderRequest = {
    billId,
  };

  const response = await API.post<PaymentOrderResponse>(
    "/payments/orders",
    request,
    {
      signal,
      timeout: 60000,
    },
  );

  return response.data;
}

export async function getPaymentOrder(
  paymentOrderId: string,
  signal?: AbortSignal,
): Promise<PaymentOrderStatusResponse> {
  const response = await API.get<PaymentOrderStatusResponse>(
    `/payments/orders/${encodeURIComponent(paymentOrderId)}`,
    {
      signal,
    },
  );

  return response.data;
}
