import { useCallback } from "react";
import { useAlertRefresh } from "../../../shared/hooks/useAlertRefresh";
import { Gauge, Zap, Bell, Plus, FileChartColumn, Users } from "lucide-react";

import BillingDashboardWidget from "../../billing/components/BillingDashboardWidget";
import LiveMonitoringDashboard from "../../live-readings/components/LiveMonitoringDashboard";
import { useNavigate } from "react-router-dom";

import {
  PageHeader,
  StatCard,
  Button,
  Skeleton,
  EmptyState,
} from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import { useZoneId } from "../hooks/useZoneId";

import { getZoneDashboard } from "../services/zoneService";

import ZoneConsumptionChart from "../components/ZoneConsumptionChart";

import "../zone.css";

export default function Dashboard() {
  const navigate = useNavigate();

  const zone = useZoneId();

  const fetcher = useCallback(
    (signal: AbortSignal) => getZoneDashboard(zone.zoneId, signal),
    [zone.zoneId],
  );

  const query = useFetch(fetcher, Boolean(zone.zoneId), true);
  useAlertRefresh(query.refresh, Boolean(zone.zoneId) && !query.loading, 15000);

  if (zone.loading || (query.loading && !query.data)) {
    return <Skeleton count={5} height={100} />;
  }

  if (zone.error || (query.error && !query.data)) {
    return (
      <EmptyState
        title="Unable to load dashboard"
        description={zone.error || query.error}
        action={<Button onClick={query.refresh}>Retry</Button>}
      />
    );
  }

  if (!query.data) {
    return <EmptyState title="No zone assigned" />;
  }

  const data = query.data;

  return (
    <div className="zone-page">
      <PageHeader
        title="Zone Dashboard"
        subtitle={`${data.zone.name} â€” Administration overview`}
        actions={
          <Button variant="secondary" onClick={query.refresh}>
            Refresh
          </Button>
        }
      />

      <div className="stats-grid">
        <StatCard
          label="Active meters"
          value={data.stats.activeMeters}
          hint={`Out of ${data.stats.totalMeters} meters`}
          icon={<Gauge size={22} />}
          linkTo="/zone/meters?status=Active"
        />

        <StatCard
          label="Active customers"
          value={data.stats.activeCustomers}
          hint={`Out of ${data.stats.totalCustomers} customers`}
          icon={<Users size={22} />}
          linkTo="/zone/users?status=Active"
        />

        <StatCard
          label="Average consumption per recorded week"
          value={data.average === null ? "â€”" : `${data.average.toFixed(1)} kWh`}
          hint={
            data.average === null
              ? "No readings available"
              : data.change === null
                ? `${data.consumptionMonth} â€” No previous comparison`
                : `${data.consumptionMonth} â€” ${data.change > 0 ? "+" : ""}${data.change.toFixed(1)}% vs. previous month`
          }
          icon={<Zap size={22} />}
          linkTo="/zone/reports"
        />

        <StatCard
          label="Open alerts"
          value={data.stats.openAlerts}
          hint={`${data.stats.criticalAlerts} unresolved critical alerts`}
          icon={<Bell size={22} />}
          linkTo="/zone/alerts?status=Open"
        />
      </div>

      <LiveMonitoringDashboard />

      <BillingDashboardWidget />

      <ZoneConsumptionChart zoneId={zone.zoneId} />

      <section className="zone-panel">
        <h2>Quick actions</h2>

        <div className="zone-actions">
          <Button
            icon={<Plus size={18} />}
            onClick={() => navigate("/zone/meters?add=true")}
          >
            Add meter
          </Button>

          <Button
            variant="secondary"
            icon={<FileChartColumn size={18} />}
            onClick={() => navigate("/zone/reports")}
          >
            Generate report
          </Button>
        </div>
      </section>
    </div>
  );
}

