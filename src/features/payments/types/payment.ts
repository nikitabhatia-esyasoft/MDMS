export type PaymentOrderStatus =
  | "Creating"
  | "Created"
  | "Attempted"
  | "Paid"
  | "CreationFailed"
  | "RequiresReconciliation";

export interface CreatePaymentOrderRequest {
  billId: string;
}

export interface PaymentOrderResponse {
  id: string;
  billId: string;
  razorpayOrderId: string;
  keyId: string;
  amountInPaise: number;
  amount: number;
  currency: string;
  status: PaymentOrderStatus;
  reused: boolean;
}

export interface PaymentOrderStatusResponse {
  id: string;
  billId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  status: PaymentOrderStatus;
  createdAt: string;
}

export interface PaymentVerificationRequest {
  paymentOrderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export type CheckoutState =
  | "idle"
  | "loading-script"
  | "creating-order"
  | "checkout-open"
  | "awaiting-verification"
  | "dismissed"
  | "failed"
  | "verifying"
  | "paid";

export interface PaymentVerificationResponse {
  paymentId: string;
  paymentOrderId: string;
  billId: string;
  razorpayPaymentId: string;
  amount: number;
  status: string;
  billPaid: boolean;
  alreadyProcessed: boolean;
}
