import { CreditCard } from "lucide-react";

import { Button } from "../../../shared/components";

import { useRazorpayCheckout } from "../hooks/useRazorpayCheckout";
import { usePermissions } from "../../../shared/permissions/usePermissions";
import { PERMISSIONS } from "../../../shared/permissions/permissions";

import "../payments.css";

interface Props {
  billId: string;
  disabled?: boolean;
  onPaid?: () => void;
}

export default function RazorpayPayButton({
  billId,
  disabled = false,
  onPaid,
}: Props) {
  const { can, loading } = usePermissions();
  const canPay = can(PERMISSIONS.PAYMENTS_CREATE);
  const checkout = useRazorpayCheckout(billId, onPaid);

  function startCheckout() {
    if (!canPay) return;
    void checkout.startCheckout();
  }

  const buttonDisabled =
    disabled ||
    loading ||
    !canPay ||
    checkout.loading ||
    checkout.checkoutOpen ||
    checkout.awaitingVerification ||
    checkout.state === "paid" ||
    checkout.state === "failed";

  let label = "Pay now";

  if (checkout.checkoutOpen) {
    label = "Checkout open";
  }

  if (checkout.state === "verifying") {
    label = "Verifying payment";
  }

  if (checkout.awaitingVerification) {
    label = "Verification pending";
  }

  if (checkout.state === "paid") {
    label = "Payment successful";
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
        onClick={startCheckout}
      >
        {label}
      </Button>

      {!loading && !canPay && (
        <p role="status">
          Online payment initiation is currently disabled by your administrator.
        </p>
      )}

      <span className="payment-test-label">Test mode</span>

      {checkout.awaitingVerification && checkout.verificationDetails && (
        <Button variant="secondary" onClick={checkout.retryVerification}>
          Retry verification
        </Button>
      )}

      {checkout.message && (
        <div
          className={`payment-feedback ` + `payment-${checkout.state}`}
          role="status"
          aria-live="polite"
        >
          <p>{checkout.message}</p>

          {checkout.order && (
            <small>Order reference: {checkout.order.razorpayOrderId}</small>
          )}
        </div>
      )}
    </div>
  );
}
