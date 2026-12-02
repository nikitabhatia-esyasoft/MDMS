import { useCallback, useState } from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  ChartCard,
  Modal,
  PageHeader,
  Select,
  StatusBadge,
  Tabs,
} from "../../../shared/components";
import { useFetch } from "../../../shared/hooks/useFetch";
import type { ListQuery } from "../../../shared/types/api";
import type { User } from "../../../shared/types/models";
import type { Column } from "../../../shared/types/table";
import EnterpriseTable from "../components/EnterpriseTable";
import {
  getEnterpriseUsers,
  getUserStatusHistory,
  getZoneOptions,
} from "../services/enterpriseService";

const roleLabels = {
  enterprise: "Enterprise admin",
  zone: "Zone admin",
  user: "Consumer",
};

export default function UserManagement() {
  const [tab, setTab] = useState<"admins" | "consumers">("admins");
  const [selected, setSelected] = useState<User | null>(null);
  const [year, setYear] = useState("");
  const zones = useFetch(getZoneOptions);
  const history = useFetch(getUserStatusHistory);
  const yearValue = year || String(history.data?.[0]?.year ?? "");
  const snapshot = history.data?.find((row) => String(row.year) === yearValue);
  const points = snapshot
    ? [
        {
          name: "Active",
          value: snapshot.active,
          color: "var(--color-chart-primary)",
        },
        {
          name: "Deactivated",
          value: snapshot.deactivated,
          color: "var(--color-chart-secondary)",
        },
      ]
    : [];
  const load = useCallback(
    (query: ListQuery, signal: AbortSignal) =>
      getEnterpriseUsers(
        {
          ...query,
          filters:
            tab === "consumers" ? { role: "user" } : { "role:ne": "user" },
        },
        signal,
      ),
    [tab],
  );
  const zoneName = (row: User) =>
    row.zoneId
      ? (zones.data?.find((zone) => zone.id === row.zoneId)?.name ?? row.zoneId)
      : "All zones";
  const columns: Column<User>[] = [
    { id: "id", header: "User ID", accessor: "id" },
    { id: "name", header: "Name", accessor: "name", sortable: true },
    { id: "email", header: "Email", accessor: "email" },
    { id: "role", header: "Role", render: (row) => roleLabels[row.role] },
    { id: "zone", header: "Zone", render: zoneName },
    {
      id: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="enterprise-page">
      <PageHeader
        title="User & Role Management"
        subtitle="Review administrators, consumers, and account status."
      />
      <ChartCard
        title="Account status"
        emptyMessage="Historical account analytics integration is pending."
        subtitle={
          snapshot
            ? `${snapshot.active} active · ${snapshot.deactivated} deactivated`
            : undefined
        }
        loading={history.loading}
        error={history.error}
        empty={!snapshot}
        actions={
          <Select
            label="Snapshot year"
            value={yearValue}
            disabled={!history.data?.length}
            options={(history.data ?? []).map((row) => ({
              label: String(row.year),
              value: String(row.year),
            }))}
            onChange={(event) => setYear(event.target.value)}
          />
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={points}
              dataKey="value"
              nameKey="name"
              innerRadius="52%"
              outerRadius="78%"
            >
              {points.map((point) => (
                <Cell key={point.name} fill={point.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>
      <Tabs
        idPrefix="enterprise-users"
        activeTab={tab}
        onChange={setTab}
        items={[
          { label: "Admins", value: "admins" },
          { label: "Consumers", value: "consumers" },
        ]}
      />
      <div
        role="tabpanel"
        id={`enterprise-users-panel-${tab}`}
        aria-labelledby={`enterprise-users-tab-${tab}`}
      >
        <EnterpriseTable
          key={tab}
          load={load}
          columns={columns}
          searchField="name"
          actions={[{ label: "View user", onClick: setSelected }]}
        />
      </div>
      <Modal
        open={!!selected}
        title={selected?.name ?? "User"}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="enterprise-detail">
            <StatusBadge status={selected.status} />
            <p>
              {selected.id} · {roleLabels[selected.role]} · {zoneName(selected)}
            </p>
            <p>{selected.email}</p>
            <p>{selected.phone}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
