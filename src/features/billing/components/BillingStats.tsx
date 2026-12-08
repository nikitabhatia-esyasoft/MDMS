import { StatCard } from "../../../shared/components";

import { formatCurrency, formatUnits } from "../../../shared/utils/format";

import type { BillingSummary } from "../types/billing";

interface Props {
  summary: BillingSummary;
}

export default function BillingStats({ summary }: Props) {
  return (
    <div className="billing-stats-grid">
      <StatCard
        label="Total billed"
        value={formatCurrency(summary.totalBilled)}
      />

      <StatCard
        label="Paid bill value"
        value={formatCurrency(summary.totalPaid)}
      />

      <StatCard
        label="Outstanding"
        value={formatCurrency(summary.outstanding)}
      />

      <StatCard
        label="Overdue amount"
        value={formatCurrency(summary.overdueAmount)}
      />

      <StatCard label="Total bills" value={String(summary.totalBills)} />

      <StatCard label="Paid bills" value={String(summary.paidBills)} />

      <StatCard label="Pending bills" value={String(summary.pendingBills)} />

      <StatCard label="Overdue bills" value={String(summary.overdueBills)} />

      <StatCard
        label="Total late fees"
        value={formatCurrency(summary.totalLateFees)}
      />

      <StatCard
        label="Billed consumption"
        value={formatUnits(summary.totalConsumption)}
      />
    </div>
  );
}
