export type PaymentStatus =
  | "Created"
  | "Authorized"
  | "Captured"
  | "Failed"
  | "Refunded";

export interface PaymentHistoryItem {
  id: string;
  billId: string;
  billNumber: string;
  meterId: string;
  razorpayPaymentId: string;
  razorpayOrderId: string | null;
  receiptNumber: string | null;
  amount: number;
  currency: string;
  method: string;
  status: PaymentStatus;
  isTestMode: boolean;
  signatureVerified: boolean;
  settlesBill: boolean;
  receiptAvailable: boolean;
  createdAt: string;
  verifiedAt: string | null;
  capturedAt: string | null;
}

export interface PaymentHistoryResponse {
  data: PaymentHistoryItem[];
  items: number;
  page: number;
  pageSize: number;
  pages: number;
}

export interface PaymentHistoryQuery {
  page: number;
  pageSize: number;
  status?: string;
  method?: string;
  from?: string;
  to?: string;
}

export interface ReceiptVerificationResponse {
  valid: boolean;
  receiptNumber: string;
  amount: number;
  currency: string;
  status: string;
  isTestMode: boolean;
  verifiedAt: string | null;
}
