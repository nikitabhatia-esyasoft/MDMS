import { Bell, Gauge, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import {
  EmptyState,
  PageHeader,
  Skeleton,
  StatCard,
  StatusBadge,
} from "../../../shared/components";
import { useFetch } from "../../../shared/hooks/useFetch";
import { formatDate } from "../../../shared/utils/format";
import ZoneUsageChart from "../components/ZoneUsageChart";
import { getEnterpriseDashboard } from "../services/enterpriseService";
import ConsumptionTrend from "../../../shared/components/ConsumptionTrend";

export default function Dashboard() {
  const query = useFetch(getEnterpriseDashboard);
  if (query.loading) return <Skeleton count={4} height={96} />;
  const data = query.data;
  if (!data)
    return (
      <EmptyState
        title="Enterprise overview unavailable"
        description={query.error}
        action={<button onClick={query.refresh}>Retry</button>}
      />
    );
  return (
    <div className="enterprise-page">
      <PageHeader
        title="Enterprise Dashboard"
        subtitle="Monitor the meter network across all zones."
      />
      <div className="stats-grid">
        <StatCard
          label="Total zones"
          value={data.zones}
          icon={<MapPin size={22} />}
          linkTo="/enterprise/zones"
        />
        <StatCard
          label="Total meters"
          value={data.meters}
          icon={<Gauge size={22} />}
          linkTo="/enterprise/meters"
        />
        <StatCard
          label="Critical alerts"
          value={data.criticalAlerts.items}
          icon={<Bell size={22} />}
          linkTo="/enterprise/alerts"
        />
      </div>
      <div className="enterprise-overview">
        <ZoneUsageChart
          title="Average consumption per recorded week by zone"
          data={data.usage}
        />
        <section className="enterprise-panel">
          <div className="enterprise-heading">
            <h2>Recent critical alerts</h2>
            <Link to="/enterprise/alerts">View alerts</Link>
          </div>
          {data.criticalAlerts.data.length ? (
            <ul className="enterprise-alerts">
              {data.criticalAlerts.data.map((alert) => (
                <li key={alert.id}>
                  <div>
                    <strong>{alert.title}</strong>
                    <span>
                      {alert.zoneName} · {formatDate(alert.createdAt)}
                    </span>
                  </div>
                  <StatusBadge status={alert.status} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No critical alerts" />
          )}
        </section>
      </div>
      <ConsumptionTrend title="Enterprise consumption trend" />
    </div>
  );
}
