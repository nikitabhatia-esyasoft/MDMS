import { useCallback } from "react";

import { Button, Skeleton, EmptyState } from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import { getBillingSummary } from "../services/billingService";

import BillingStats from "./BillingStats";

import "../billing.css";

export default function BillingDashboardWidget() {
  const fetcher = useCallback(
    (signal: AbortSignal) => getBillingSummary(undefined, undefined, signal),
    [],
  );

  const query = useFetch(fetcher);

  return (
    <section className="billing-panel">
      <h2>Billing overview</h2>

      {query.loading ? (
        <Skeleton count={4} height={90} />
      ) : query.error ? (
        <EmptyState
          title="Unable to load billing overview"
          action={<Button onClick={query.refresh}>Retry</Button>}
        />
      ) : query.data ? (
        <BillingStats summary={query.data} />
      ) : null}
    </section>
  );
}
