import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { formatCurrency } from "../../../shared/utils/format";

import type { BillingTrend } from "../types/billing";

interface Props {
  data: BillingTrend[];
}

export default function BillingTrendChart({ data }: Props) {
  return (
    <section className="billing-panel">
      <h2>Six-month billing trend</h2>

      <div className="billing-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--color-chart-grid)"
            />

            <XAxis
              dataKey="month"
              tick={{ fill: "var(--color-text-secondary)" }}
            />

            <YAxis
              tickFormatter={formatCurrency}
              width={85}
              tick={{ fill: "var(--color-text-secondary)" }}
            />

            <Tooltip
              formatter={(value) => formatCurrency(Number(value ?? 0))}
              contentStyle={{
                backgroundColor: "var(--color-surface)",
                borderColor: "var(--color-border)",
                color: "var(--color-text)",
              }}
              labelStyle={{ color: "var(--color-text)" }}
            />

            <Legend wrapperStyle={{ color: "var(--color-text-secondary)" }} />

            <Bar
              dataKey="billed"
              name="Billed"
              fill="var(--color-chart-primary)"
            />

            <Bar
              dataKey="paid"
              name="Paid bill value"
              fill="var(--color-success)"
            />

            <Bar
              dataKey="outstanding"
              name="Outstanding"
              fill="var(--color-warning)"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
