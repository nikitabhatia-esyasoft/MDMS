import { useCallback } from "react";

import { useParams } from "react-router-dom";

import { CheckCircle, AlertCircle } from "lucide-react";

import { useFetch } from "../../../shared/hooks/useFetch";

import { verifyReceipt } from "../services/paymentHistoryService";

import "../payment-history.css";

export default function VerifyReceipt() {
  const { receiptNumber = "" } = useParams();

  const fetcher = useCallback(
    (signal: AbortSignal) => verifyReceipt(receiptNumber, signal),
    [receiptNumber],
  );

  const query = useFetch(fetcher, Boolean(receiptNumber));

  const receipt = query.data;

  return (
    <main className="receipt-verification-page">
      <section className="receipt-verification-card">
        <p className="receipt-brand">MDMS</p>

        <h1>Receipt verification</h1>

        {query.loading ? (
          <p role="status">Verifying receipt...</p>
        ) : query.error || !receipt?.valid ? (
          <>
            <AlertCircle size={48} className="receipt-error-icon" />

            <h2>Receipt not verified</h2>

            <p>
              The receipt could not be verified. Check the reference or try
              again later.
            </p>

            <button type="button" onClick={query.refresh}>
              Retry verification
            </button>
          </>
        ) : (
          <>
            <CheckCircle size={52} className="receipt-success-icon" />

            <h2>Verified receipt</h2>

            <p>This receipt matches a verified payment stored in MDMS.</p>

            <h1>
              {new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: receipt.currency,
              }).format(receipt.amount)}
            </h1>

            <dl className="payment-detail-grid">
              <div>
                <dt>Receipt number</dt>
                <dd>{receipt.receiptNumber}</dd>
              </div>

              <div>
                <dt>Verification status</dt>
                <dd>{receipt.status}</dd>
              </div>

              <div>
                <dt>Verified at</dt>
                <dd>
                  {receipt.verifiedAt
                    ? new Date(receipt.verifiedAt).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                      })
                    : "—"}
                </dd>
              </div>
            </dl>

            {receipt.isTestMode && (
              <p className="payment-history-notice">
                TEST MODE — This receipt does not represent a real monetary
                transaction.
              </p>
            )}
          </>
        )}

        <p className="receipt-footer">Meter Data Management System</p>
      </section>
    </main>
  );
}
