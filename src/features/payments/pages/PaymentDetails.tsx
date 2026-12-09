import { useCallback } from "react";

import { useNavigate, useParams } from "react-router-dom";

import {
  PageHeader,
  Button,
  Skeleton,
  EmptyState,
  StatusBadge,
} from "../../../shared/components";

import DocumentDownloadButton from "../../../shared/components/DocumentDownloadButton";

import { downloadPaymentReceipt } from "../../../shared/services/reportService";

import { useFetch } from "../../../shared/hooks/useFetch";

import { getPaymentDetails } from "../services/paymentHistoryService";

import "../payment-history.css";

export default function PaymentDetails() {
  const { paymentId = "" } = useParams();

  const navigate = useNavigate();

  const fetcher = useCallback(
    (signal: AbortSignal) => getPaymentDetails(paymentId, signal),
    [paymentId],
  );

  const query = useFetch(fetcher, Boolean(paymentId));

  if (query.loading) {
    return <Skeleton count={5} height={70} />;
  }

  const payment = query.data;

  if (query.error || !payment) {
    return (
      <EmptyState
        title="Payment unavailable"
        description="The transaction may not exist or may not belong to your account."
        action={
          <Button onClick={() => navigate("/user/payments")}>
            Back to payments
          </Button>
        }
      />
    );
  }

  const amount = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: payment.currency,
  }).format(payment.amount);

  const details = [
    ["Bill number", payment.billNumber],
    ["Meter ID", payment.meterId],
    ["Payment method", payment.method],
    ["Razorpay payment ID", payment.razorpayPaymentId],
    ["Razorpay order ID", payment.razorpayOrderId],
    ["Receipt number", payment.receiptNumber],
    [
      "Signature verification",
      payment.signatureVerified ? "Verified" : "Unverified",
    ],
    ["Bill settlement", payment.settlesBill ? "Settled" : "Not settled"],
    [
      "Verified at",
      payment.verifiedAt
        ? new Date(payment.verifiedAt).toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
          })
        : null,
    ],
  ];

  return (
    <div className="payment-history-page">
      <PageHeader
        title="Payment details"
        subtitle={payment.id}
        actions={
          <Button
            variant="secondary"
            onClick={() => navigate("/user/payments")}
          >
            Back to payments
          </Button>
        }
      />

      <section className="payment-history-panel">
        <div className="payment-detail-summary">
          <span>Payment amount</span>

          <h1>{amount}</h1>

          <StatusBadge status={payment.status} />

          {payment.isTestMode && (
            <p className="payment-history-notice">
              Razorpay Test Mode — no real money transferred.
            </p>
          )}
        </div>

        <dl className="payment-detail-grid">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value || "—"}</dd>
            </div>
          ))}
        </dl>

        <div className="payment-row-actions">
          <Button
            variant="secondary"
            onClick={() => navigate(`/user/bills/${payment.billId}`)}
          >
            View original bill
          </Button>

          {payment.receiptAvailable && (
            <DocumentDownloadButton
              label="Download payment receipt"
              download={() => downloadPaymentReceipt(payment.id)}
            />
          )}
        </div>
      </section>
    </div>
  );
}
