export interface BillingSummary {
  totalBills: number;
  paidBills: number;
  pendingBills: number;
  overdueBills: number;
  totalBilled: number;
  totalPaid: number;
  outstanding: number;
  overdueAmount: number;
  totalLateFees: number;
  totalConsumption: number;
}

export interface BillFinancialDetails {
  id: string;
  billNumber: string;
  tariffVersion: string;
  energyCharge: number;
  fixedCharge: number;
  taxAmount: number;
  lateFee: number;
  amount: number;
  lateFeeAppliedAt: string | null;
}

export interface BillingTrend {
  month: string;
  billed: number;
  paid: number;
  outstanding: number;
}

export interface BillGenerationResult {
  generated: number;
  skipped: number;
  failed: number;
}

export interface OverdueProcessingResult {
  asOfDate: string;
  processed: number;
  skipped: number;
  failed: number;
  totalLateFees: number;
}

export interface BillingAutomationResult {
  asOfDate: string;
  monthlyJobsExecuted: number;
  monthlyJobsSkipped: number;
  monthlyJobsFailed: number;
  overdueProcessing: OverdueProcessingResult;
  remindersCreated: number;
}
