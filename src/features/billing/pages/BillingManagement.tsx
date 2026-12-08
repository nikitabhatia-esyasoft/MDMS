import { useCallback, useState } from "react";

import { isAxiosError } from "axios";

import {
  PageHeader,
  Button,
  Skeleton,
  EmptyState,
} from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import { useAuth } from "../../auth/context/useAuth";

import BillingStats from "../components/BillingStats";

import BillingTrendChart from "../components/BillingTrendChart";

import {
  getBillingSummary,
  getBillingTrend,
  generateMonthlyBills,
  runBillingAutomation,
  processOverdueBills,
  createDueReminders,
} from "../services/billingService";

import type { BillGenerationResult } from "../types/billing";

import "../billing.css";

function getPreviousMonth() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  const year = Number(parts.find((p) => p.type === "year")?.value);

  const month = Number(parts.find((p) => p.type === "month")?.value);

  const date = new Date(Date.UTC(year, month - 2, 1));

  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(
    2,
    "0",
  )}`;
}

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return (
        "Request timed out. Refresh the billing " + "summary before retrying."
      );
    }

    const data = error.response?.data;

    if (typeof data === "string") {
      return data;
    }

    if (typeof data?.message === "string") {
      return data.message;
    }

    if (typeof data?.detail === "string") {
      return data.detail;
    }
  }

  return "Billing operation failed. Please try again.";
}

export default function BillingManagement() {
  const { session } = useAuth();

  const isEnterprise = session?.role === "enterprise";

  const [month, setMonth] = useState(getPreviousMonth);

  const [busy, setBusy] = useState(false);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  const [result, setResult] = useState<BillGenerationResult | null>(null);

  const summaryFetcher = useCallback(
    (signal: AbortSignal) => {
      if (!month) {
        return getBillingSummary(undefined, undefined, signal);
      }

      const [year, monthNumber] = month.split("-").map(Number);

      return getBillingSummary(year, monthNumber, signal);
    },
    [month],
  );

  const summaryQuery = useFetch(summaryFetcher);

  const trendFetcher = useCallback(
    (signal: AbortSignal) => getBillingTrend(signal),
    [],
  );

  const trendQuery = useFetch(trendFetcher);

  function refresh() {
    summaryQuery.refresh();
    trendQuery.refresh();
  }

  async function execute(operation: () => Promise<void>) {
    if (busy || !isEnterprise) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");
    setResult(null);

    try {
      await operation();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      refresh();
      setBusy(false);
    }
  }

  function handleGenerate() {
    if (!month || month > getPreviousMonth()) {
      setError("Select a completed billing month.");
      return;
    }

    const confirmed = window.confirm(
      `Generate bills for ${month}? ` +
        "Existing bills will not be duplicated.",
    );

    if (!confirmed) {
      return;
    }

    void execute(async () => {
      const [year, monthNumber] = month.split("-").map(Number);

      const response = await generateMonthlyBills(year, monthNumber);

      setResult(response);

      setMessage(
        response.failed > 0
          ? "Generation finished with some failures."
          : "Bill generation completed.",
      );
    });
  }

  function handleAutomation() {
    if (!window.confirm("Run the configured billing automation cycle?")) {
      return;
    }

    void execute(async () => {
      const response = await runBillingAutomation();

      setMessage(
        `Monthly jobs completed: ${response.monthlyJobsExecuted}. Failed: ${
          response.monthlyJobsFailed
        }. Overdue bills processed: ${
          response.overdueProcessing.processed
        }. Reminders: ${response.remindersCreated}.`,
      );
    });
  }

  function handleOverdue() {
    if (!window.confirm("Apply eligible overdue charges?")) {
      return;
    }

    void execute(async () => {
      const response = await processOverdueBills();

      setMessage(
        `Processed ${response.processed} bills. ` +
          `Failed: ${response.failed}.`,
      );
    });
  }

  function handleReminders() {
    void execute(async () => {
      const response = await createDueReminders();

      setMessage(`${response.remindersCreated} reminders created.`);
    });
  }

  return (
    <div className="billing-page">
      <PageHeader
        title="Billing management"
        subtitle={
          isEnterprise
            ? "Generate and manage enterprise bills"
            : "Monitor billing within your zone"
        }
        actions={
          <Button variant="secondary" onClick={refresh} disabled={busy}>
            Refresh
          </Button>
        }
      />

      <section className="billing-panel">
        <div className="billing-toolbar">
          <div className="billing-field">
            <label htmlFor="billing-month">Billing month</label>

            <input
              id="billing-month"
              type="month"
              value={month}
              min="2000-01"
              max={getPreviousMonth()}
              disabled={busy}
              onChange={(event) => setMonth(event.target.value)}
            />
          </div>

          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => setMonth("")}
          >
            All months
          </Button>

          {isEnterprise && (
            <Button disabled={busy || !month} onClick={handleGenerate}>
              {busy ? "Processing..." : "Generate bills"}
            </Button>
          )}
        </div>

        {isEnterprise && (
          <div className="billing-toolbar">
            <Button
              variant="secondary"
              disabled={busy}
              onClick={handleAutomation}
            >
              Run automation
            </Button>

            <Button variant="secondary" disabled={busy} onClick={handleOverdue}>
              Process overdue
            </Button>

            <Button
              variant="secondary"
              disabled={busy}
              onClick={handleReminders}
            >
              Create reminders
            </Button>
          </div>
        )}

        {busy && (
          <p role="status">Processing billing operation. Please wait.</p>
        )}

        {message && (
          <p className="billing-success" role="status">
            {message}
          </p>
        )}

        {error && (
          <p className="billing-error" role="alert">
            {error}
          </p>
        )}

        {result && (
          <div className="billing-result-grid">
            <div>
              <span>Generated</span>
              <strong>{result.generated}</strong>
            </div>

            <div>
              <span>Skipped</span>
              <strong>{result.skipped}</strong>
            </div>

            <div>
              <span>Failed</span>
              <strong>{result.failed}</strong>
            </div>
          </div>
        )}
      </section>

      {summaryQuery.loading ? (
        <Skeleton count={4} height={90} />
      ) : summaryQuery.error ? (
        <EmptyState
          title="Unable to load billing summary"
          action={<Button onClick={summaryQuery.refresh}>Retry</Button>}
        />
      ) : summaryQuery.data ? (
        <BillingStats summary={summaryQuery.data} />
      ) : (
        <EmptyState title="No billing data" />
      )}

      {trendQuery.loading ? (
        <Skeleton count={1} height={300} />
      ) : trendQuery.error ? (
        <EmptyState
          title="Unable to load billing trend"
          action={<Button onClick={trendQuery.refresh}>Retry</Button>}
        />
      ) : trendQuery.data ? (
        <BillingTrendChart data={trendQuery.data} />
      ) : null}
    </div>
  );
}
