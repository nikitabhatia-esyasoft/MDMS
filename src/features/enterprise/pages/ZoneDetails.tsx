import { useCallback} from "react";
import { Link, useParams } from "react-router-dom";
import {
  EmptyState,
  PageHeader,
  Skeleton,
  StatCard,
  StatusBadge,
  Tabs,
} from "../../../shared/components";
import { useFetch } from "../../../shared/hooks/useFetch";
import type { ListQuery } from "../../../shared/types/api";
import type { User } from "../../../shared/types/models";
import type { Column } from "../../../shared/types/table";
import EnterpriseMeters from "../components/EnterpriseMeters";
import EnterpriseTable from "../components/EnterpriseTable";
import {
  getEnterpriseUsers,
  getZoneDetails,
} from "../services/enterpriseService";
import { useTableQuery } from "../../../shared/hooks/useTableQuery";

const columns: Column<User>[] = [
  { id: "id", header: "Customer ID", accessor: "id", sortable: true },
  { id: "name", header: "Name", accessor: "name", sortable: true },
  { id: "email", header: "Email", accessor: "email", sortable: true },
  {
    id: "meters",
    header: "Meters",
    accessor: "meterCount",
    align: "right",
    sortable: true,
  },
  {
    id: "status",
    header: "Status",
    render: (row) => <StatusBadge status={row.status} />,
    sortKey: "status",
    sortable: true,
  },
];

export default function ZoneDetails() {
  const { zoneId = "" } = useParams();
  // const [tab, setTab] = useState<"meters" | "users">("meters");
  const table = useTableQuery();

  const tab: "meters" | "users" =
    table.getFilter("tab") === "users" ? "users" : "meters";

  function setTab(value: "meters" | "users") {
    table.update({
      tab: value,
      search: undefined,
      sort: undefined,
      status: undefined,
    });
  }
  const fetcher = useCallback(
    (signal: AbortSignal) => getZoneDetails(zoneId, signal),
    [zoneId],
  );
  const query = useFetch(fetcher, Boolean(zoneId));
  const loadUsers = useCallback(
    (query: ListQuery, signal: AbortSignal) =>
      getEnterpriseUsers(
        {
          ...query,
          filters: {
            ...query.filters,
            zoneId,
            role: "user",
          },
        },
        signal,
      ),
    [zoneId],
  );
  if (query.loading) return <Skeleton count={4} height={90} />;
  const data = query.data;
  if (!data)
    return (
      <EmptyState
        title="Zone unavailable"
        description={query.error}
        action={<Link to="/enterprise/zones">Back to zones</Link>}
      />
    );
  return (
    <div className="enterprise-page">
      <PageHeader
        title={data.zone.name}
        subtitle={`${data.zone.location} · ${data.zone.pincode}`}
        actions={<Link to="/enterprise/zones">Back to zones</Link>}
      />
      <div className="stats-grid">
        <StatCard label="Total meters" value={data.meters.items} />
        <StatCard label="Customers" value={data.users.items} />
        <StatCard label="Assigned administrator" value={data.zone.adminName} />
      </div>
      <div className="enterprise-panel">
        <StatusBadge status={data.zone.status} />
        <p>{data.zone.description}</p>
      </div>
      <Tabs
        idPrefix="zone-details"
        items={[
          { label: "Meters", value: "meters" },
          { label: "Customers", value: "users" },
        ]}
        activeTab={tab}
        onChange={setTab}
      />
      <div
        role="tabpanel"
        id={`zone-details-panel-${tab}`}
        aria-labelledby={`zone-details-tab-${tab}`}
      >
        {tab === "meters" ? (
          <EnterpriseMeters key={zoneId} zoneId={zoneId} />
        ) : (
          <EnterpriseTable
            key={zoneId}
            load={loadUsers}
            columns={columns}
            searchField="name"
            statusOptions={["Active", "Deactivated"]}
            defaultSort="name"
          />
        )}
      </div>
    </div>
  );
}
