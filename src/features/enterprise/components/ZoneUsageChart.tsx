import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "../../../shared/components";
import type { ZoneUsage } from "../services/enterpriseService";

interface Props {
  title: string;
  data?: ZoneUsage[] | null;
  loading?: boolean;
  error?: string;
  compare?: boolean;
}

export default function ZoneUsageChart({
  title,
  data,
  loading,
  error,
  compare,
}: Props) {
  const hasPrevious = compare && data?.some((row) => row.previous !== null);
  return (
    <ChartCard
      title={title}
      height={320}
      loading={loading}
      error={error}
      empty={
        !data?.some(
          (row) => row.current !== null || (compare && row.previous !== null),
        )
      }
      emptyMessage="No consumption readings are available for this period."
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data ?? []} margin={{ top: 12, right: 12 }}>
          <CartesianGrid
            stroke="var(--color-chart-grid)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis dataKey="zone" tick={{ fontSize: 12 }} />
          <YAxis width={88} unit=" kWh" tick={{ fontSize: 12 }} />
          <Tooltip />
          {hasPrevious && <Legend />}
          <Bar
            isAnimationActive={false}
            dataKey="current"
            name={compare ? "Current period" : title}
            unit=" kWh"
            fill="var(--color-chart-primary)"
            radius={[4, 4, 0, 0]}
          />
          {hasPrevious && (
            <Bar
              isAnimationActive={false}
              dataKey="previous"
              name="Previous period"
              unit=" kWh"
              fill="var(--color-chart-secondary)"
              radius={[4, 4, 0, 0]}
            />
          )}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
