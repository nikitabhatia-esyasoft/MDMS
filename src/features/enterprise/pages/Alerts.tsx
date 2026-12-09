import { useCallback, useState } from "react";
import {
  Modal,
  PageHeader,
  Select,
  StatusBadge,
} from "../../../shared/components";
import AcknowledgeAlertDialog from "../../../shared/components/AcknowledgeAlertDialog";
import { useAlertRefresh } from "../../../shared/hooks/useAlertRefresh";
import AlertLifecycleDetails from "../../../shared/components/AlertLifecycleDetails";
import ResolveAlertDialog from "../../../shared/components/ResolveAlertDialog";
import { useFetch } from "../../../shared/hooks/useFetch";
import type { ListQuery } from "../../../shared/types/api";
import type { Alert } from "../../../shared/types/models";
import type { Column } from "../../../shared/types/table";
import { formatDateTime } from "../../../shared/utils/format";
import EnterpriseTable from "../components/EnterpriseTable";
import {
  getEnterpriseAlerts,
  getZoneOptions,
} from "../services/enterpriseService";
import { useTableQuery } from "../../../shared/hooks/useTableQuery";

const columns: Column<Alert>[] = [
  { id: "title", header: "Alert", accessor: "title", sortable: true },
  { id: "zone", header: "Zone", accessor: "zoneName", sortable: true },
  { id: "meter", header: "Meter", accessor: "meterId" },
  {
    id: "severity",
    header: "Severity",
    render: (row) => <StatusBadge status={row.severity} />,
  },
  {
    id: "status",
    header: "Status",
    render: (row) => <StatusBadge status={row.status} />,
  },
  {
    id: "created",
    header: "Date",
    accessor: "createdAt",
    sortable: true,
    render: (row) => formatDateTime(row.createdAt),
  },
];

export default function Alerts() {
  const zones = useFetch(getZoneOptions);
  // const [zone, setZone] = useState("");
  // const [severity, setSeverity] = useState("");
  // const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<Alert | null>(null);
  const [resolving, setResolving] = useState<Alert | null>(null);
  const [acknowledging, setAcknowledging] = useState<Alert | null>(null);
  const [revision, setRevision] = useState(0);
  const refreshAlerts = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);

  useAlertRefresh(
    refreshAlerts,
    !selected && !acknowledging && !resolving,
    30000,
  );
  const table = useTableQuery();

  const zone = table.getFilter("zoneId");
  const severity = table.getFilter("severity");
  const status = table.getFilter("status");

  const setZone = (value: string) => table.setFilter("zoneId", value);

  const setSeverity = (value: string) => table.setFilter("severity", value);

  const setStatus = (value: string) => table.setFilter("status", value);
  const load = useCallback(
    (query: ListQuery, signal: AbortSignal) =>
      getEnterpriseAlerts(
        {
          ...query,
          filters: {
            zoneId: zone || undefined,
            severity: severity || undefined,
            status: status || undefined,
          },
        },
        signal,
      ),
    [zone, severity, status],
  );

  return (
    <div className="enterprise-page table-workspace">
      <PageHeader
        title="Enterprise Alerts"
        subtitle="Review meter alerts across every zone."
      />
      <div className="enterprise-filters">
        <Select
          label="Zone"
          value={zone}
          options={[
            { label: "All zones", value: "" },
            ...(zones.data ?? []).map((item) => ({
              label: item.name,
              value: item.id,
            })),
          ]}
          onChange={(event) => setZone(event.target.value)}
          error={zones.error || undefined}
        />
        <Select
          label="Severity"
          value={severity}
          options={[
            { label: "All severities", value: "" },
            ...["Critical", "High", "Medium", "Low", "Warning", "Info"].map(
              (value) => ({
                label: value,
                value,
              }),
            ),
          ]}
          onChange={(event) => setSeverity(event.target.value)}
        />
        <Select
          label="Status"
          value={status}
          options={[
            { label: "All statuses", value: "" },
            ...["Open", "Acknowledged", "Resolved"].map((value) => ({
              label: value,
              value,
            })),
          ]}
          onChange={(event) => setStatus(event.target.value)}
        />
      </div>
      <EnterpriseTable
        key={JSON.stringify([zone, severity, status, revision])}
        load={load}
        columns={columns}
        searchField="title"
        defaultSort="-createdAt"
        actions={[
          {
            label: "View alert",

            onClick: setSelected,
          },
          {
            label: "Acknowledge",

            hidden: (row) => row.status !== "Open",

            onClick: setAcknowledging,
          },
          {
            label: "Resolve",

            hidden: (row) => row.status !== "Acknowledged",

            onClick: setResolving,
          },
        ]}
      />
      <Modal
        open={Boolean(selected)}
        title={selected?.title ?? "Alert"}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="enterprise-detail">
            <p>{selected.message}</p>
            <p>
              {selected.zoneName} · {selected.meterId} ·{" "}
              {formatDateTime(selected.createdAt)}
            </p>
            <AlertLifecycleDetails key={selected.id} alertId={selected.id} />
          </div>
        )}
      </Modal>
      <AcknowledgeAlertDialog
        alert={acknowledging}
        onCancel={() => setAcknowledging(null)}
        onAcknowledged={() => {
          setAcknowledging(null);

          setRevision((value) => value + 1);
        }}
      />
      <ResolveAlertDialog
        alert={resolving}
        onCancel={() => setResolving(null)}
        onResolved={() => {
          setResolving(null);
          setRevision((value) => value + 1);
        }}
      />
    </div>
  );
}
