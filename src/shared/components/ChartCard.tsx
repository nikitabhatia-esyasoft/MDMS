import type { ReactNode } from "react";

import TimeRangeToggle from "./TimeRangeToggle";

import type { TimeRange } from "./TimeRangeToggle";

import Loader from "./Loader";
import EmptyState from "./EmptyState";
import { useUiText } from "../i18n/useUiText";

interface ChartCardProps {
  title: string;
  subtitle?: string;
  emptyMessage?: string;
  range?: TimeRange;
  onRangeChange?: (range: TimeRange) => void;
  ranges?: TimeRange[];

  loading?: boolean;
  empty?: boolean;
  error?: string;

  height?: number;
  actions?: ReactNode;
  children: ReactNode;
}

function ChartCard({
  title,
  subtitle,
  emptyMessage = "No readings are available for this period.",
  range,
  onRangeChange,
  ranges,

  loading = false,
  empty = false,
  error,

  height = 300,
  actions,
  children,
}: ChartCardProps) {
  const tr = useUiText();
  return (
    <section className="chart-card">
      <div className="chart-card-header">
        <div>
          <h2>{tr(title)}</h2>

          {subtitle && <p>{tr(subtitle)}</p>}
        </div>

        <div className="chart-card-actions">
          {range && onRangeChange && (
            <TimeRangeToggle
              value={range}
              onChange={onRangeChange}
              options={ranges}
            />
          )}

          {actions}
        </div>
      </div>

      <div className="chart-card-content" style={{ height }}>
        {loading ? (
          <Loader message="Loading chart..." />
        ) : error ? (
          <EmptyState title="Unable to load chart" description={error} />
        ) : empty ? (
          <EmptyState title="No chart data" description={emptyMessage} />
        ) : (
          children
        )}
      </div>
    </section>
  );
}

export default ChartCard;
