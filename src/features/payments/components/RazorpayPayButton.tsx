import { CreditCard } from "lucide-react";

import { Button } from "../../../shared/components";

import { useRazorpayCheckout } from "../hooks/useRazorpayCheckout";

import "../payments.css";

interface Props {
  billId: string;
  disabled?: boolean;
}

export default function RazorpayPayButton({ billId, disabled = false }: Props) {
  const checkout = useRazorpayCheckout(billId);

  const buttonDisabled =
    disabled ||
    checkout.loading ||
    checkout.checkoutOpen ||
    checkout.awaitingVerification ||
    checkout.state === "failed";

  let label = "Pay now";

  if (checkout.checkoutOpen) {
    label = "Checkout open";
  }

  if (checkout.awaitingVerification) {
    label = "Verification pending";
  }

  if (checkout.state === "failed") {
    label = "Check payment status";
  }

  return (
    <div className="razorpay-payment">
      <Button
        icon={<CreditCard size={16} />}
        loading={checkout.loading}
        disabled={buttonDisabled}
        onClick={() => void checkout.startCheckout()}
      >
        {label}
      </Button>

      <span className="payment-test-label">Test mode</span>

      {checkout.message && (
        <div
          className={`payment-feedback ` + `payment-${checkout.state}`}
          role={checkout.state === "failed" ? "alert" : "status"}
          aria-live="polite"
        >
          <p>{checkout.message}</p>

          {checkout.verificationDetails && (
            <small>
              Payment reference:{" "}
              {checkout.verificationDetails.razorpayPaymentId}
            </small>
          )}

          {checkout.order && (
            <small>Order reference: {checkout.order.razorpayOrderId}</small>
          )}
        </div>
      )}
    </div>
  );
}
