import { useCallback, useState } from "react";

import { PageHeader } from "../../../shared/components";

import ConsumptionTrend from "../../../shared/components/ConsumptionTrend";

import type { TimeRange } from "../../../shared/components/TimeRangeToggle";

import { useFetch } from "../../../shared/hooks/useFetch";

import ZoneUsageChart from "../components/ZoneUsageChart";

import { getZoneUsage } from "../services/enterpriseService";

export default function Reports() {
  const [period, setPeriod] = useState<TimeRange>("week");

  const fetcher = useCallback(
    (signal: AbortSignal) => getZoneUsage(period, signal),
    [period],
  );

  const report = useFetch(fetcher);

  return (
    <div className="enterprise-page">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Analyse electricity consumption across all zones."
      />

      <ConsumptionTrend
        title="Enterprise consumption trend"
        range={period}
        onRangeChange={setPeriod}
      />

      <ZoneUsageChart
        title="Consumption comparison by zone"
        data={report.data}
        loading={report.loading}
        error={report.error}
        compare
      />
    </div>
  );
}
