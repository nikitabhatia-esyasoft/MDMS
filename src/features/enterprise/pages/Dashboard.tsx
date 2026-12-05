import { Bell, Gauge, MapPin, Users } from "lucide-react";

import { Link } from "react-router-dom";

import { useUiText } from "../../../shared/i18n/useUiText";

import ZoneConsumptionHeatmap from "../components/ZoneConsumptionHeatmap";

import {
  EmptyState,
  PageHeader,
  Skeleton,
  StatCard,
  StatusBadge,
  Button,
} from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import { formatDate } from "../../../shared/utils/format";
import ZoneUsageChart from "../components/ZoneUsageChart";
import ZoneMap from "../components/ZoneMap";

import { getEnterpriseDashboard } from "../services/enterpriseService";
import ConsumptionTrend from "../../../shared/components/ConsumptionTrend";

export default function Dashboard() {
  const tr = useUiText();
  const query = useFetch(getEnterpriseDashboard);

  if (query.loading) {
    return <Skeleton count={4} height={96} />;
  }

  const data = query.data;

  if (!data) {
    return (
      <EmptyState
        title="Enterprise overview unavailable"
        description={query.error}
        action={<Button onClick={query.refresh}>Retry</Button>}
      />
    );
  }

  const stats = data.stats;

  return (
    <div className="enterprise-page">
      <PageHeader
        title="Enterprise Dashboard"
        subtitle="Monitor the meter network across all zones."
        actions={
          <Button variant="secondary" onClick={query.refresh}>
            Refresh
          </Button>
        }
      />

      <div className="stats-grid">
        <StatCard
          label="Total zones"
          value={stats.totalZones}
          hint={`${stats.activeZones} active zones`}
          icon={<MapPin size={22} />}
          linkTo="/enterprise/zones"
        />

        <StatCard
          label="Active meters"
          value={stats.activeMeters}
          hint={`Out of ${stats.totalMeters} meters`}
          icon={<Gauge size={22} />}
          linkTo="/enterprise/meters?status=Active"
        />

        <StatCard
          label="Active users"
          value={stats.activeUsers}
          hint={`Out of ${stats.totalUsers} accounts`}
          icon={<Users size={22} />}
          linkTo="/enterprise/users?status=Active"
        />

        <StatCard
          label="Critical alerts"
          value={stats.criticalAlerts}
          hint="Unresolved critical alerts"
          icon={<Bell size={22} />}
          linkTo="/enterprise/alerts?severity=Critical"
        />
      </div>

      <div className="enterprise-overview">
        <ZoneUsageChart
          title="Average consumption per recorded week by zone"
          data={data.usage}
        />

        <section className="enterprise-panel">
          <div className="enterprise-heading">
            <h2>{tr("Recent critical alerts")}</h2>

            <Link to="/enterprise/alerts?severity=Critical">View alerts</Link>
          </div>

          {data.criticalAlerts.data.length ? (
            <ul className="enterprise-alerts">
              {data.criticalAlerts.data.map((alert) => (
                <li key={alert.id}>
                  <div>
                    <strong>{alert.title}</strong>

                    <span>
                      {alert.zoneName}
                      {" · "}
                      {formatDate(alert.createdAt)}
                    </span>
                  </div>

                  <StatusBadge status={alert.status} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No unresolved critical alerts" />
          )}
        </section>
      </div>

      <ConsumptionTrend title="Enterprise consumption trend" />
      <ZoneMap />
      <ZoneConsumptionHeatmap />
    </div>
  );
}
