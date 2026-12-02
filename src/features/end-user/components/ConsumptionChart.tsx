import { useCallback, useState } from "react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { ChartCard } from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import { getConsumptionSeries } from "../services/consumptionService";

import type { ConsumptionRange } from "../types/consumption";

interface ConsumptionChartProps {
  meterId: string;
}

export default function ConsumptionChart({ meterId }: ConsumptionChartProps) {
  const [range, setRange] = useState<ConsumptionRange>("week");

  const fetcher = useCallback(
    (signal: AbortSignal) => getConsumptionSeries(meterId, range, signal),
    [meterId, range],
  );

  const { data, loading, error } = useFetch(fetcher);

  return (
    <ChartCard
      title="Energy consumption"
      subtitle="Monitor electricity usage over time"
      range={range}
      onRangeChange={setRange}
      loading={loading}
      error={error}
      empty={!data?.length}
      emptyMessage="Consumption analytics integration is pending."
    >
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart
          data={data ?? []}
          margin={{
            top: 12,
            right: 15,
            left: 0,
            bottom: 0,
          }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--color-chart-grid)"
            vertical={false}
          />

          <XAxis
            dataKey="label"
            stroke="var(--color-text-muted)"
            fontSize={12}
          />

          <YAxis
            width="auto"
            tick={{ fontSize: 12 }}
            stroke="var(--color-text-muted)"
            fontSize={12}
            unit=" kWh"
          />

          <Tooltip
            contentStyle={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: 8,
              color: "var(--color-text)",
            }}
          />

          <Area
            type="monotone"
            dataKey="units"
            name="Consumption (kWh)"
            stroke="var(--color-chart-primary)"
            fill="var(--color-chart-primary)"
            fillOpacity={0.12}
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
