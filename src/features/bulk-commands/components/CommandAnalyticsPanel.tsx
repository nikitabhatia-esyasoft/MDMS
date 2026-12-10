import { Activity, CheckCircle2, Clock, RefreshCw, Timer, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { getCommandAnalytics } from "../services/advancedCommandService";
import type { CommandAnalytics } from "../types/advancedCommands";

interface Props {
  requestId: string;
  revision: number;
}

export default function CommandAnalyticsPanel({ requestId, revision }: Props) {
  const [data, setData] = useState<CommandAnalytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void getCommandAnalytics(requestId, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setData(response);
          setError(null);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setData(null);
          setError("Unable to load command analytics.");
        }
      });
    return () => controller.abort();
  }, [requestId, revision]);

  if (error) return <div className="bc-analytics" role="alert">{error}</div>;
  if (!data || data.requestId !== requestId)
    return <div className="bc-analytics">Loading command analytics...</div>;

  const cards = [
    { label: "Success rate", value: `${data.successRate.toFixed(1)}%`, icon: CheckCircle2, color: "success" },
    { label: "Failure rate", value: `${data.failureRate.toFixed(1)}%`, icon: XCircle, color: "danger" },
    { label: "Completion rate", value: `${data.completionRate.toFixed(1)}%`, icon: Activity, color: "primary" },
    { label: "Average execution", value: data.completed ? `${(data.averageExecutionMilliseconds / 1000).toFixed(2)} s` : "—", icon: Clock, color: "primary" },
    { label: "Total attempts", value: data.totalAttempts, icon: RefreshCw, color: "primary" },
    { label: "Maximum execution", value: data.completed ? `${(data.maximumExecutionMilliseconds / 1000).toFixed(2)} s` : "—", icon: Timer, color: "primary" },
  ];
  const distribution = [
    { count: data.succeeded, color: "var(--color-success)" },
    { count: data.failed, color: "var(--color-danger)" },
    { count: data.processing, color: "var(--color-primary)" },
    { count: data.queued, color: "var(--color-warning)" },
    { count: data.pending, color: "var(--color-text-muted)" },
  ];

  return (
    <section className="bc-analytics">
      <h2>Execution Analytics</h2>
      <div className="bc-analytics-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="bc-analytics-card">
              <Icon size={20} className={`bc-analytics-${card.color}`} />
              <span>{card.label}</span>
              <strong>{card.value}</strong>
            </article>
          );
        })}
      </div>
      <div className="bc-analytics-distribution">
        <h3>Execution distribution</h3>
        <div className="bc-distribution-bar" role="img" aria-label="Command status distribution">
          {distribution.map((item) => (
            <div key={item.color} style={{
              width: `${data.totalCommands ? item.count / data.totalCommands * 100 : 0}%`,
              background: item.color,
            }} />
          ))}
        </div>
        <div className="bc-distribution-legend">
          <span>Succeeded: {data.succeeded}</span>
          <span>Failed: {data.failed}</span>
          <span>Processing: {data.processing}</span>
          <span>Queued: {data.queued}</span>
          <span>Pending: {data.pending}</span>
        </div>
      </div>
    </section>
  );
}
