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

import {
  ChartCard,
  Select,
} from "../../../shared/components";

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
    <section className="zone-panel">

      <div className="zone-chart-controls">

        <Select
          label="Time range"
          value={range}
          options={[
            { label: "Week", value: "week" },
            { label: "Month", value: "month" },
          ]}
          onChange={event =>
            setRange(
              event.target.value as
                "week" | "month"
            )
          }
        />

      </div>

      <ChartCard
        title="Consumption trend"
        loading={query.loading}
        error={query.error}
        empty={!query.data?.length}
      >
        <ResponsiveContainer
          width="100%"
          height={300}
        >
          <LineChart data={query.data ?? []}>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--color-chart-grid)"
              vertical={false}
            />

            <XAxis
              dataKey="label"
              stroke="var(--color-text-muted)"
            />

            <YAxis
              unit=" kWh"
              stroke="var(--color-text-muted)"
            />

            <Tooltip />

            <Legend />

            <Line
              type="monotone"
              dataKey="units"
              name="Current period"
              stroke="var(--color-chart-primary)"
              strokeWidth={2}
            />

            <Line
              type="monotone"
              dataKey="previousUnits"
              name="Previous period"
              stroke="var(--color-chart-secondary)"
              strokeDasharray="5 5"
              strokeWidth={2}
            />

          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

    </section>
  );
}