import { useCallback, useState } from "react";
import { PageHeader, Select } from "../../../shared/components";
import { useFetch } from "../../../shared/hooks/useFetch";
import ZoneUsageChart from "../components/ZoneUsageChart";
import { getZoneUsage } from "../services/enterpriseService";

export default function Reports() {
  const [period, setPeriod] = useState<"week" | "month" | "year">("week");
  const fetcher = useCallback((signal: AbortSignal) => getZoneUsage(period, signal), [period]);
  const report = useFetch(fetcher);
  return <div className="enterprise-page">
    <PageHeader title="Reports & Analytics" subtitle="Compare electricity consumption across zones." />
    <div className="enterprise-filters">
      <Select label="Period" value={period} options={[
        { label: "Week", value: "week" }, { label: "Month", value: "month" }, { label: "Year", value: "year" },
      ]} onChange={event => {
        const value = event.target.value;
        if (value === "week" || value === "month" || value === "year") setPeriod(value);
      }} />
    </div>
    <ZoneUsageChart title="Consumption by zone" data={report.data} loading={report.loading} error={report.error} compare />
  </div>;
}
