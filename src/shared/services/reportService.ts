import axios from "axios";

import API from "../../services/http";

import { buildListParams } from "../../services/api";

import type { ListQuery, QueryParams } from "../types/api";

export interface ReportRequest {
  from: string;
  to: string;
  meterIds: string[];
}

export interface ReportDay {
  date: string;
  units: number;
  readingCount: number;
}

export interface ConsumptionReport {
  zoneId: string;
  from: string;
  to: string;
  meterIds: string[];
  meterCount: number;
  totalConsumption: number;
  days: ReportDay[];
}

export async function generateReport(request: ReportRequest) {
  const response = await API.post<ConsumptionReport>(
    "/reports/consumption",
    request,
    {
      timeout: 60000,
    },
  );

  return response.data;
}

async function downloadDocument(
  endpoint: string,
  filename: string,
  method: "GET" | "POST" = "GET",
  data?: ReportRequest,
  params?: QueryParams,
) {
  try {
    const response = await API.request<Blob>({
      url: endpoint,
      method,
      data,
      params,
      responseType: "blob",
      timeout: 120000,
    });

    const url = URL.createObjectURL(response.data);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
      const text = await error.response.data.text();

      let message = "Document generation failed.";

      try {
        const problem = JSON.parse(text);

        message = problem.detail ?? problem.title ?? message;
      } catch {
        // Response was not JSON.
      }

      const err = new Error(message);
      throw err;
    }

    throw error;
  }
}

export function downloadConsumptionReport(
  request: ReportRequest,
  format: "csv" | "pdf",
) {
  return downloadDocument(
    `/reports/consumption/${format}`,
    `consumption-${request.from}-${request.to}.${format}`,
    "POST",
    request,
  );
}

export function downloadBillPdf(billId: string) {
  return downloadDocument(
    `/reports/bills/${encodeURIComponent(billId)}/pdf`,
    `bill-${billId}.pdf`,
  );
}

export function downloadAuditPdf(query: ListQuery) {
  const params = buildListParams(query);

  delete params._page;
  delete params._per_page;

  return downloadDocument(
    "/exports/audit-logs/pdf",
    "audit-logs.pdf",
    "GET",
    undefined,
    params,
  );
}

export function downloadPaymentReceipt(paymentId: string) {
  return downloadDocument(
    `/payments/history/${encodeURIComponent(paymentId)}/receipt`,
    `receipt-${paymentId}.pdf`,
  );
}

export function downloadBillReceipt(billId: string) {
  return downloadDocument(
    `/payments/bills/${encodeURIComponent(billId)}/receipt`,
    `payment-receipt-${billId}.pdf`,
  );
}
