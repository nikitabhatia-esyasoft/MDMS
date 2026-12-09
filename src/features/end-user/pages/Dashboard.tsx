import { useCallback, useState } from "react";

import { Skeleton, EmptyState, Button } from "../../../shared/components";

import { useIdentity } from "../../auth/context/useIdentity";
import LiveMonitoringDashboard from "../../live-readings/components/LiveMonitoringDashboard";

import { useFetch } from "../../../shared/hooks/useFetch";

import {
  getConsumer,
  getConsumerMeters,
  getConsumerZone,
} from "../services/consumerService";

import ConsumerWelcome from "../components/ConsumerWelcome";

import ConsumptionChart from "../components/ConsumptionChart";

import CustomerBillStats from "../components/CustomerBillStats";

import QuickActions from "../components/QuickActions";

import "../consumer.css";

export default function Dashboard() {
  const { userId } = useIdentity("user");

  const [meterId, setMeterId] = useState("");

  const fetcher = useCallback(
    async (signal: AbortSignal) => {
      const [consumer, meters] = await Promise.all([
        getConsumer(userId, signal),
        getConsumerMeters(userId, signal),
      ]);

      const zone = await getConsumerZone(consumer.zoneId, signal);

      return {
        consumer,
        meters,
        zone,
      };
    },
    [userId],
  );

  const { data, loading, error, refresh } = useFetch(fetcher, Boolean(userId));

  if (!userId) {
    return <EmptyState title="Customer account unavailable" />;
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

  return (
    <div className="consumer-page">
      <ConsumerWelcome
        consumer={data.consumer}
        zoneName={data.zone.name}
        meters={data.meters}
        selectedMeter={selectedMeter}
        onMeterChange={setMeterId}
      />

      <LiveMonitoringDashboard />

      {selectedMeter ? (
        <>
          <CustomerBillStats
            key={selectedMeter.id}
            meterId={selectedMeter.id}
          />

          <ConsumptionChart meterId={selectedMeter.id} />
        </>
      ) : (
        <EmptyState
          title="No meters assigned"
          description="Consumption and billing data will appear when a meter is assigned."
        />
      )}

      <QuickActions />
    </div>
  );
}
