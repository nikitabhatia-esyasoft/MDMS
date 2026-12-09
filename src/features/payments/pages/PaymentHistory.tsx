import { useCallback, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  PageHeader,
  Button,
  EmptyState,
  Skeleton,
  StatusBadge,
} from "../../../shared/components";

import DocumentDownloadButton from "../../../shared/components/DocumentDownloadButton";

import { downloadPaymentReceipt } from "../../../shared/services/reportService";

import { useFetch } from "../../../shared/hooks/useFetch";

import { getPaymentHistory } from "../services/paymentHistoryService";

import { useIdentity } from "../../auth/context/useIdentity";

import "../payment-history.css";

function money(amount: number, currency: string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(amount);
}

export default function PaymentHistory() {
  const navigate = useNavigate();

  const { userId } = useIdentity("user");

  const [page, setPage] = useState(1);

  const [pageSize, setPageSize] = useState(10);

  const [status, setStatus] = useState("");

  const [method, setMethod] = useState("");

  const [from, setFrom] = useState("");

  const [to, setTo] = useState("");

  const invalidRange = Boolean(from && to && from > to);

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getPaymentHistory(
        {
          page,
          pageSize,
          status: status || undefined,
          method: method || undefined,
          from: from || undefined,
          to: to || undefined,
        },
        signal,
      ),
    [page, pageSize, status, method, from, to],
  );

  const query = useFetch(fetcher, Boolean(userId) && !invalidRange);

  const payments = query.data?.data ?? [];

  const totalPages = query.data?.pages ?? 0;

  function resetFilters() {
    setStatus("");
    setMethod("");
    setFrom("");
    setTo("");
    setPage(1);
  }

  return (
    <div className="payment-history-page">
      <PageHeader
        title="Payment history"
        subtitle="View your verified payments and receipts."
        actions={
          <Button variant="secondary" onClick={() => navigate("/user/bills")}>
            View bills
          </Button>
        }
      />

      <div className="payment-history-notice">
        Payments made through Razorpay Test Mode do not involve real money.
      </div>

      <section className="payment-history-panel">
        <div className="payment-filter-grid">
          <label>
            Status
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All statuses</option>
              <option value="Captured">Captured</option>
              <option value="Failed">Failed</option>
            </select>
          </label>

          <label>
            Payment method
            <select
              value={method}
              onChange={(event) => {
                setMethod(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All methods</option>
              <option value="Upi">UPI</option>
              <option value="Card">Card</option>
              <option value="NetBanking">Net banking</option>
              <option value="Wallet">Wallet</option>
            </select>
          </label>

          <label>
            From date
            <input
              type="date"
              value={from}
              onChange={(event) => {
                setFrom(event.target.value);
                setPage(1);
              }}
            />
          </label>

          <label>
            To date
            <input
              type="date"
              value={to}
              onChange={(event) => {
                setTo(event.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>

        <div className="payment-filter-actions">
          <Button variant="secondary" onClick={resetFilters}>
            Clear filters
          </Button>

          <Button
            variant="secondary"
            onClick={query.refresh}
            disabled={query.loading || invalidRange}
          >
            Refresh
          </Button>
        </div>

        {invalidRange ? (
          <p role="alert">From date must be before or equal to To date.</p>
        ) : query.loading ? (
          <Skeleton count={5} height={65} />
        ) : query.error ? (
          <EmptyState
            title="Unable to load payment history"
            action={<Button onClick={query.refresh}>Try again</Button>}
          />
        ) : payments.length === 0 ? (
          <EmptyState
            title="No payment transactions found"
            description="Completed transactions will appear here."
          />
        ) : (
          <>
            <div className="payment-table-scroll">
              <table className="payment-history-table">
                <thead>
                  <tr>
                    <th>Bill number</th>
                    <th>Payment date</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id}>
                      <td>
                        {payment.billNumber}
                        {payment.isTestMode && <small>Test payment</small>}
                      </td>

                      <td>
                        {new Date(payment.createdAt).toLocaleString("en-IN", {
                          timeZone: "Asia/Kolkata",
                        })}
                      </td>

                      <td>{money(payment.amount, payment.currency)}</td>

                      <td>{payment.method}</td>

                      <td>
                        <StatusBadge status={payment.status} />
                      </td>

                      <td>
                        <div className="payment-row-actions">
                          <Button
                            variant="secondary"
                            onClick={() =>
                              navigate(`/user/payments/${payment.id}`)
                            }
                          >
                            Details
                          </Button>

                          {payment.receiptAvailable && (
                            <DocumentDownloadButton
                              label="Receipt"
                              download={() =>
                                downloadPaymentReceipt(payment.id)
                              }
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="payment-pagination">
              <span>{query.data?.items ?? 0} transactions</span>

              <label>
                Rows per page
                <select
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));

                    setPage(1);
                  }}
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </label>

              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((previous) => previous - 1)}
              >
                Previous
              </Button>

              <span>
                Page {page} of {totalPages}
              </span>

              <Button
                variant="secondary"
                disabled={page >= totalPages}
                onClick={() => setPage((previous) => previous + 1)}
              >
                Next
              </Button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
