import { useCallback, useState } from "react";

import { Zap, Receipt, Wallet, CalendarDays } from "lucide-react";

import {
  StatCard,
  Skeleton,
  EmptyState,
  Button,
} from "../../../shared/components";

import { useAuth } from "../../auth/context/useAuth";

import { useFetch } from "../../../shared/hooks/useFetch";

import {
  formatCurrency,
  formatDate,
  formatUnits,
} from "../../../shared/utils/format";

import {
  getConsumer,
  getConsumerMeters,
  getConsumerZone,
  getConsumerBillSummary,
} from "../services/consumerService";

import ConsumerWelcome from "../components/ConsumerWelcome";

import ConsumptionChart from "../components/ConsumptionChart";

import QuickActions from "../components/QuickActions";

import "../consumer.css";

export default function Dashboard() {
  const { session } = useAuth();

  const userId = session?.userId ?? "";

  const [meterId, setMeterId] = useState("");

  const fetcher = useCallback(
    async (signal: AbortSignal) => {
      const [consumer, meters, bills] = await Promise.all([
        getConsumer(userId, signal),
        getConsumerMeters(userId, signal),
        getConsumerBillSummary(userId, signal),
      ]);

      const zone = await getConsumerZone(consumer.zoneId, signal);

      return {
        consumer,
        meters,
        bills,
        zone,
      };
    },
    [userId],
  );

  const { data, loading, error, refresh } = useFetch(fetcher, Boolean(userId));

  if (!userId) {
    return (
      <EmptyState
        title="Select a consumer account"
        description="Use the demonstration login to select an account."
      />
    );
  }

  if (loading) {
    return <Skeleton count={6} height={100} />;
  }

  if (error) {
    return (
      <EmptyState
        title="Unable to load dashboard"
        description={error}
        action={<Button onClick={refresh}>Try again</Button>}
      />
    );
  }

  if (!data) {
    return <EmptyState />;
  }

  const selectedMeter =
    data.meters.find((meter) => meter.id === meterId) ?? data.meters[0];

  const meterBills = data.bills.filter(
    (bill) => bill.meterId === selectedMeter?.id,
  );
  console.log("meter bills", meterBills);

  const latestBill = meterBills[0];
  console.log("latets", latestBill);

  const outstanding = meterBills
    .filter((bill) => bill.status !== "Paid")
    .reduce((total, bill) => total + bill.amount, 0);

  const lastPayment = meterBills
    .filter((bill) => bill.status === "Paid" && bill.paidAt)
    .sort(
      (a, b) => new Date(b.paidAt!).getTime() - new Date(a.paidAt!).getTime(),
    )[0];

  return (
    <div className="consumer-page">
      <ConsumerWelcome
        consumer={data.consumer}
        zoneName={data.zone.name}
        meters={data.meters}
        selectedMeter={selectedMeter}
        onMeterChange={setMeterId}
      />

      <div className="stats-grid">
        <StatCard
          label="Monthly consumption"
          value={latestBill ? formatUnits(latestBill.consumption) : "—"}
          hint="Latest available billing month"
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
          linkTo="/user/bills"
        />

        <StatCard
          label="Outstanding amount"
          value={formatCurrency(outstanding)}
          hint="Pending and overdue bills"
          icon={<Wallet size={22} />}
          linkTo="/user/bills?status=unpaid"
        />

        <StatCard
          label="Last payment"
          value={formatDate(lastPayment?.paidAt)}
          hint={
            lastPayment
              ? formatCurrency(lastPayment.amount)
              : "No payment recorded"
          }
          icon={<CalendarDays size={22} />}
        />
      </div>

      {selectedMeter ? (
        <ConsumptionChart meterId={selectedMeter.id} />
      ) : (
        <EmptyState
          title="No meters assigned"
          description="Consumption data will appear when a meter is available."
        />
      )}

      <QuickActions />
    </div>
  );
}
