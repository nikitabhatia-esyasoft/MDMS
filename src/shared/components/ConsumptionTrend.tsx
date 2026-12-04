import { useCallback, useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import ChartCard from "./ChartCard";

import { useFetch } from "../hooks/useFetch";

import {
  getConsumptionAnalytics,
} from "../services/consumptionAnalyticsService";

import type {
  TimeRange,
} from "./TimeRangeToggle";

interface Props {
  title?: string;
  zoneId?: string;
  meterId?: string;
  meterIds?: string[];
  date?: string;
  range?: TimeRange;
  onRangeChange?: (range: TimeRange) => void;
  compare?: boolean;
}

export default function ConsumptionTrend({
  title = "Consumption trend",
  zoneId,
  meterId,
  meterIds,
  date,
  range: controlledRange,
  onRangeChange,
  compare = true,
}: Props) {
  const [localRange, setLocalRange] =
    useState<TimeRange>("week");

  const range =
    controlledRange ?? localRange;

  const selectionKey = JSON.stringify(
    meterIds ?? (meterId ? [meterId] : []),
  );

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getConsumptionAnalytics(
        {
          range,
          zoneId,
          date,
          meterIds: JSON.parse(
            selectionKey,
          ) as string[],
        },
        signal,
      ),
    [range, zoneId, date, selectionKey],
  );

  const query = useFetch(fetcher);

  const points = query.data?.points ?? [];

  const chartData = points.map(point => ({
    ...point,

    units: point.readingCount > 0
      ? point.units
      : null,

    previousUnits:
      point.previousReadingCount > 0
        ? point.previousUnits
        : null,
  }));

  const hasPrevious =
    compare &&
    points.some(
      point => point.previousReadingCount > 0,
    );

  const hasData =
    points.some(
      point => point.readingCount > 0,
    ) || hasPrevious;

  return (
    <ChartCard
      title={title}
      subtitle={
        query.data
          ? `${query.data.from} to ${query.data.to} (IST)`
          : "Electricity consumption from meter readings"
      }
      range={range}
      ranges={["day", "week", "month", "year"]}
      onRangeChange={
        onRangeChange ?? setLocalRange
      }
      loading={query.loading}
      error={query.error}
      empty={!hasData}
      emptyMessage="No readings are available for the selected period."
      height={320}
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
      >
        <LineChart
          data={chartData}
          margin={{ top: 12, right: 12 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--color-chart-grid)"
            vertical={false}
          />

          <XAxis
            dataKey="label"
            tick={{ fontSize: 12 }}
            stroke="var(--color-text-muted)"
          />

          <YAxis
            width="auto"
            unit=" kWh"
            tick={{ fontSize: 12 }}
            stroke="var(--color-text-muted)"
          />

          <Tooltip />

          <Legend />

          <Line
            type="linear"
            dataKey="units"
            name="Current period"
            unit=" kWh"
            stroke="var(--color-chart-primary)"
            strokeWidth={2}
            connectNulls={false}
            isAnimationActive={false}
          />

          {hasPrevious && (
            <Line
              type="linear"
              dataKey="previousUnits"
              name="Previous period"
              unit=" kWh"
              stroke="var(--color-chart-secondary)"
              strokeWidth={2}
              strokeDasharray="5 5"
              connectNulls={false}
              isAnimationActive={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}