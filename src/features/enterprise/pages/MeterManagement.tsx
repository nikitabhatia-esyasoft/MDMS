import { useState } from "react";

import { PageHeader, Tabs } from "../../../shared/components";
import EnterpriseMeters from "../components/EnterpriseMeters";
import ZoneUsageChart from "../components/ZoneUsageChart";
import { useFetch } from "../../../shared/hooks/useFetch";
import { getMonthlyZoneUsage } from "../services/enterpriseService";

type MeterTab = "meters" | "consumption";

export default function MeterManagement() {
  const [tab, setTab] = useState<MeterTab>("meters");
  const usage = useFetch(getMonthlyZoneUsage, tab === "consumption");

  return (
    <div className="enterprise-page table-workspace">
      <PageHeader
        title="Meter Management"
        subtitle="Inspect meters and monthly consumption across the network."
      />

      <Tabs
        idPrefix="enterprise-meters"
        activeTab={tab}
        onChange={setTab}
        items={[
          { label: "Meters", value: "meters" },
          { label: "Consumption by zone", value: "consumption" },
        ]}
      />

      <div
        id="enterprise-meters-panel-meters"
        aria-labelledby="enterprise-meters-tab-meters"
        className="table-workspace-content"
        role="tabpanel"
        hidden={tab !== "meters"}
      >
        <EnterpriseMeters showZone />
      </div>

      <div
        id="enterprise-meters-panel-consumption"
        aria-labelledby="enterprise-meters-tab-consumption"
        role="tabpanel"
        hidden={tab !== "consumption"}
      >
        {tab === "consumption" && (
          <ZoneUsageChart
            title="Monthly consumption by zone"
            data={usage.data}
            loading={usage.loading}
            error={usage.error}
          />
        )}
      </div>
    </div>
  );
}
