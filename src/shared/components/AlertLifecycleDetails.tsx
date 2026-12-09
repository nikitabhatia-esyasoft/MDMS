import { useCallback } from "react";

import { useFetch } from "../hooks/useFetch";

import { getAlertLifecycle } from "../services/alertService";

import { formatDate } from "../utils/format";

import StatusBadge from "./StatusBadge";

import "./alert-lifecycle.css";

interface Props {
  alertId: string;
}

export default function AlertLifecycleDetails({ alertId }: Props) {
  const fetcher = useCallback(
    (signal: AbortSignal) => getAlertLifecycle(alertId, signal),
    [alertId],
  );

  const query = useFetch(fetcher, Boolean(alertId));

  if (query.loading) {
    return <p>Loading alert history...</p>;
  }

  if (query.error) {
    return (
      <div>
        <p>{query.error}</p>

        <button type="button" onClick={query.refresh}>
          Retry
        </button>
      </div>
    );
  }

  const alert = query.data;

  if (!alert) {
    return null;
  }

  return (
    <section className="alert-lifecycle-details">
      <h3>Alert lifecycle</h3>

      <div>
        <StatusBadge status={alert.status} />
      </div>

      <dl>
        <dt>Source</dt>

        <dd>
          {alert.isAutomaticallyGenerated
            ? "Automatic detection"
            : "Manual / existing alert"}
        </dd>

        <dt>Rule</dt>

        <dd>{alert.ruleKey ?? "—"}</dd>

        <dt>Observed value</dt>

        <dd>{alert.observedValue ?? "—"}</dd>

        <dt>Threshold</dt>

        <dd>{alert.thresholdValue ?? "—"}</dd>

        <dt>Created</dt>

        <dd>{formatDate(alert.createdAt)}</dd>

        <dt>Last detected</dt>

        <dd>{alert.lastDetectedAt ? formatDate(alert.lastDetectedAt) : "—"}</dd>

        <dt>Acknowledged at</dt>

        <dd>
          {alert.acknowledgedAt
            ? formatDate(alert.acknowledgedAt)
            : "Not acknowledged"}
        </dd>

        <dt>Acknowledged by</dt>

        <dd>{alert.acknowledgedById ?? "—"}</dd>

        <dt>Resolved at</dt>

        <dd>
          {alert.resolvedAt ? formatDate(alert.resolvedAt) : "Not resolved"}
        </dd>

        <dt>Resolved by</dt>

        <dd>{alert.resolvedById ?? "—"}</dd>
      </dl>

      {alert.resolutionNote && (
        <div>
          <h4>Resolution note</h4>

          <div className="alert-resolution-note">{alert.resolutionNote}</div>
        </div>
      )}
    </section>
  );
}
