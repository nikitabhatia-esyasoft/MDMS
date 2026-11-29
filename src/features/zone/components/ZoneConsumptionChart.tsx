import {
  useCallback,
  useState,
} from "react";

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

import { ChartCard } from "../../../shared/components";

import { useFetch } from
  "../../../shared/hooks/useFetch";

import { getZoneConsumption } from
  "../services/zoneService";

interface Props {
  zoneId: string;
  meterId?: string;
}

export default function ZoneConsumptionChart({
  zoneId,
  meterId,
}: Props) {
  const [range, setRange] =
    useState<"week" | "month">("week");

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getZoneConsumption(
        zoneId,
        range,
        meterId,
        signal
      ),
    [zoneId, range, meterId]
  );

  const query = useFetch(
    fetcher,
    Boolean(zoneId)
  );

  return (
    <ChartCard
      title="Consumption trend"
      range={range}
      ranges={["week", "month"]}
      onRangeChange={value => {
        if (value === "week" || value === "month") setRange(value);
      }}
      loading={query.loading}
      error={query.error}
      empty={!query.data?.length}
    >
      <ResponsiveContainer
        width="100%"
        height={300}
      >
        <LineChart data={query.data ?? []} margin={{ top: 12, right: 12 }}>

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
            type="monotone"
            dataKey="units"
            name="Current period"
            unit=" kWh"
            stroke="var(--color-chart-primary)"
            strokeWidth={2}
          />

          {query.data?.some(point => point.previousUnits != null) && (
            <Line
              type="monotone"
              dataKey="previousUnits"
              name="Previous period"
              unit=" kWh"
              stroke="var(--color-chart-secondary)"
              strokeDasharray="5 5"
              strokeWidth={2}
            />
          )}

        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}