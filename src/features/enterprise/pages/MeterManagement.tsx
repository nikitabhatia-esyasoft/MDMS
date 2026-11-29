import { useState } from "react";
import { PageHeader, Select } from "../../../shared/components";
import { useFetch } from "../../../shared/hooks/useFetch";
import EnterpriseMeters from "../components/EnterpriseMeters";
import ZoneUsageChart from "../components/ZoneUsageChart";
import { getMonthlyZoneUsage, getZoneOptions } from "../services/enterpriseService";

export default function MeterManagement() {
  const [zone, setZone] = useState("");
  const zones = useFetch(getZoneOptions);
  const usage = useFetch(getMonthlyZoneUsage);
  return <div className="enterprise-page">
    <PageHeader title="Meter Management" subtitle="Inspect meters and monthly consumption across the network." />
    <div className="enterprise-filters">
      <Select label="Zone" value={zone} options={[{ label: "All zones", value: "" }, ...(zones.data ?? []).map(item => ({ label: item.name, value: item.id }))]} onChange={event => setZone(event.target.value)} error={zones.error || undefined} />
    </div>
    <EnterpriseMeters key={zone} zoneId={zone || undefined} showZone />
    <ZoneUsageChart title="Monthly consumption by zone" data={usage.data} loading={usage.loading} error={usage.error} />
  </div>;
}
