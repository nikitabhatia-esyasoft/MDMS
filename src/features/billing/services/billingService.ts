import API from "../../../services/http";

import type {
  BillingSummary,
  BillingTrend,
  BillFinancialDetails,
  BillGenerationResult,
  BillingAutomationResult,
  OverdueProcessingResult,
} from "../types/billing";

export async function getBillingSummary(
  year?: number,
  month?: number,
  signal?: AbortSignal,
) {
  const response = await API.get<BillingSummary>("/billing/summary", {
    params: { year, month },
    signal,
  });

  return response.data;
}

export async function getBillingTrend(signal?: AbortSignal) {
  const response = await API.get<BillingTrend[]>("/billing/trend", { signal });

  return response.data;
}

export async function getBillFinancialDetails(
  billId: string,
  signal?: AbortSignal,
) {
  const response = await API.get<BillFinancialDetails>(
    `/billing/bills/${encodeURIComponent(billId)}/financial-details`,
    { signal },
  );

  return response.data;
}

export async function generateMonthlyBills(year: number, month: number) {
  const response = await API.post<BillGenerationResult>(
    "/billing/generate",
    { year, month },
    { timeout: 120000 },
  );

  return response.data;
}

export async function runBillingAutomation() {
  const response = await API.post<BillingAutomationResult>(
    "/billing/automation/run",
    undefined,
    { timeout: 120000 },
  );

  return response.data;
}

export async function processOverdueBills() {
  const response = await API.post<OverdueProcessingResult>(
    "/billing/automation/overdue",
    undefined,
    { timeout: 120000 },
  );

  return response.data;
}

export async function createDueReminders() {
  const response = await API.post<{
    remindersCreated: number;
  }>("/billing/automation/reminders");

  return response.data;
}
