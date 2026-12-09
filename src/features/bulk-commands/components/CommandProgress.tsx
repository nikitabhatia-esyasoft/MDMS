import type {
  CommandStatusCounts,
} from "../types/bulkCommands";

import {
  getProgress,
} from "../utils/commandUtils";

interface Props {
  counts: CommandStatusCounts;
  total: number;
}

export default function CommandProgress({
  counts,
  total,
}: Props) {
  const progress =
    getProgress(counts, total);

  const stats = [
    {
      label: "Total commands",
      value: total,
      className: "total",
    },
    {
      label: "Succeeded",
      value: counts.succeeded,
      className: "succeeded",
    },
    {
      label: "Failed",
      value: counts.failed,
      className: "failed",
    },
    {
      label: "Processing",
      value: counts.processing,
      className: "processing",
    },
    {
      label: "Queued",
      value: counts.queued,
      className: "queued",
    },
    {
      label: "Pending",
      value: counts.pending,
      className: "pending",
    },
  ];

  const segments = [
    {
      status: "succeeded",
      count: counts.succeeded,
    },
    {
      status: "failed",
      count: counts.failed,
    },
    {
      status: "processing",
      count: counts.processing,
    },
    {
      status: "queued",
      count: counts.queued,
    },
    {
      status: "pending",
      count: counts.pending,
    },
  ];

  return (
    <section className="bc-section">
      <div className="bc-stat-grid">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={
              `bc-stat bc-stat-${stat.className}`
            }
          >
            <span>{stat.label}</span>

            <strong>{stat.value}</strong>
          </div>
        ))}
      </div>

      <div className="bc-progress-heading">
        <strong>Execution progress</strong>

        <strong>{progress}%</strong>
      </div>

      <div
        className="bc-progress-track"
        role="progressbar"
        aria-label="Command execution progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        {segments.map((segment) => (
          <div
            key={segment.status}
            className={
              `bc-progress-${segment.status}`
            }
            style={{
              width:
                total > 0
                  ? `${(segment.count / total) * 100}%`
                  : "0%",
            }}
            title={
              `${segment.status}: ${segment.count}`
            }
          />
        ))}
      </div>

      <p>
        {counts.succeeded + counts.failed} of{" "}
        {total} commands completed.
      </p>
    </section>
  );
}
