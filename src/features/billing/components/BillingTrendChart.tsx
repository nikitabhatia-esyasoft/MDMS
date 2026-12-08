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
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="month" />

            <YAxis
              tickFormatter={(value: number) =>
                `₹${value.toLocaleString("en-IN")}`
              }
              width={85}
            />

            <Tooltip
              formatter={(value) => formatCurrency(Number(value ?? 0))}
            />

            <Legend />

            <Bar dataKey="billed" name="Billed" fill="#2563eb" />

            <Bar dataKey="paid" name="Paid bill value" fill="#16a34a" />

            <Bar dataKey="outstanding" name="Outstanding" fill="#f59e0b" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
