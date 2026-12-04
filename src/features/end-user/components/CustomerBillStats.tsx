import { useCallback } from "react";

import { Zap, Receipt, Wallet, CalendarDays } from "lucide-react";

import {
  StatCard,
  Skeleton,
  EmptyState,
  Button,
} from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import {
  formatCurrency,
  formatDate,
  formatUnits,
  formatMonth,
} from "../../../shared/utils/format";

import { getCustomerDashboardStats } from "../../../shared/services/dashboardService";

interface Props {
  meterId: string;
}

export default function CustomerBillStats({ meterId }: Props) {
  const fetcher = useCallback(
    (signal: AbortSignal) => getCustomerDashboardStats(meterId, signal),
    [meterId],
  );

  const query = useFetch(fetcher);

  if (query.loading) {
    return (
      <div className="stats-grid">
        <Skeleton count={4} height={100} />
      </div>
    );
  }

  if (!query.data) {
    return (
      <EmptyState
        title="Unable to load billing summary"
        description={query.error}
        action={<Button onClick={query.refresh}>Retry</Button>}
      />
    );
  }

  const { latestBill, outstanding, lastPayment } = query.data;

  return (
    <div className="stats-grid">
      <StatCard
        label="Monthly consumption"
        value={formatUnits(latestBill?.consumption)}
        hint={
          latestBill
            ? formatMonth(latestBill.periodStart.slice(0, 7))
            : "No billing history"
        }
        icon={<Zap size={22} />}
        linkTo="/user/meter-data"
      />

      <StatCard
        label="Latest monthly bill"
        value={latestBill ? formatCurrency(latestBill.amount) : "—"}
        hint={
          latestBill
            ? `Due ${formatDate(latestBill.dueDate)}`
            : "No bill available"
        }
        icon={<Receipt size={22} />}
        linkTo={latestBill ? `/user/bills/${latestBill.id}` : "/user/bills"}
      />

      <StatCard
        label="Outstanding amount"
        value={formatCurrency(outstanding)}
        hint="Pending and overdue bills for this meter"
        icon={<Wallet size={22} />}
        linkTo="/user/bills?status=unpaid"
      />

      <StatCard
        label="Last payment"
        value={formatDate(lastPayment?.paidDate)}
        hint={
          lastPayment
            ? formatCurrency(lastPayment.amount)
            : "No payment recorded"
        }
        icon={<CalendarDays size={22} />}
      />
    </div>
  );
}
