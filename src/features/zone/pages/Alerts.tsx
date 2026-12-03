import { useCallback, useState } from "react";

import {
  PageHeader,
  DataTable,
  StatusBadge,
  Select,
  Button,
  Modal,
} from "../../../shared/components";

import ResolveAlertDialog from "../../../shared/components/ResolveAlertDialog";

import { useFetch } from "../../../shared/hooks/useFetch";

import { formatDate } from "../../../shared/utils/format";

import { useZoneId } from "../hooks/useZoneId";

import { getZoneAlerts } from "../services/zoneService";

import type { ZoneAlert } from "../types/zone";

import "../zone.css";

export default function Alerts() {
  const zone = useZoneId();

  const zoneId = zone.zoneId;

  const [severity, setSeverity] = useState("");

  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);

  const [pageSize, setPageSize] = useState(10);

  const [selected, setSelected] = useState<ZoneAlert | null>(null);

  const [resolving, setResolving] = useState<ZoneAlert | null>(null);

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getZoneAlerts(
        zoneId,
        {
          page,
          pageSize,
          severity,
          status,
        },
        signal,
      ),
    [zoneId, page, pageSize, severity, status],
  );

  const query = useFetch(fetcher, Boolean(zoneId));

  const columns = [
    {
      id: "title",
      accessor: "title" as const,
      header: "Alert",
    },
    {
      id: "meterId",
      accessor: "meterId" as const,
      header: "Meter",
    },
    {
      id: "severity",
      accessor: "severity" as const,
      header: "Severity",
      render: (alert: ZoneAlert) => <StatusBadge status={alert.severity} />,
    },
    {
      id: "status",
      accessor: "status" as const,
      header: "Status",
      render: (alert: ZoneAlert) => <StatusBadge status={alert.status} />,
    },
    {
      id: "createdAt",
      accessor: "createdAt" as const,
      header: "Date",
      render: (alert: ZoneAlert) => formatDate(alert.createdAt),
    },
    {
      id: "actions",
      header: "Actions",
      render: (alert: ZoneAlert) => (
        <div className="table-actions">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setSelected(alert)}
          >
            View
          </Button>
          {alert.status === "Open" && (
            <Button
              size="sm"
              disabled
              title="Alert resolution integration is pending"
              onClick={() => setResolving(alert)}
            >
              Resolve
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="zone-page">
      <PageHeader
        title="Zone Alerts"
        subtitle="Monitor operational issues within your zone."
        actions={
          <Button variant="secondary" onClick={query.refresh}>
            Refresh
          </Button>
        }
      />

      <section className="zone-panel">
        <div className="zone-filters">
          <Select
            label="Severity"
            value={severity}
            options={[
              { label: "All", value: "" },
              { label: "Critical", value: "Critical" },
              { label: "High", value: "High" },
              { label: "Medium", value: "Medium" },
              { label: "Low", value: "Low" },
            ]}
            onChange={(event) => {
              setSeverity(event.target.value);
              setPage(1);
            }}
          />

          <Select
            label="Status"
            value={status}
            options={[
              { label: "All", value: "" },
              { label: "Open", value: "Open" },
              { label: "Resolved", value: "Resolved" },
            ]}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          />
        </div>

        <DataTable<ZoneAlert>
          columns={columns}
          data={query.data?.data ?? []}
          getRowId={(alert) => alert.id}
          loading={zone.loading || query.loading}
          error={zone.error || query.error}
          page={page}
          pageSize={pageSize}
          totalItems={query.data?.items ?? 0}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </section>

      <Modal
        open={Boolean(selected)}
        title={selected?.title ?? "Alert details"}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="zone-form">
            <div className="zone-actions">
              <StatusBadge status={selected.severity} />
              <StatusBadge status={selected.status} />
            </div>

            <p>{selected.message}</p>

            <p>Meter: {selected.meterId}</p>

            <p>Date: {formatDate(selected.createdAt)}</p>

            <Button variant="secondary" onClick={() => setSelected(null)}>
              Close
            </Button>
          </div>
        )}
      </Modal>
      <ResolveAlertDialog
        alert={resolving}
        zoneId={zoneId}
        onCancel={() => setResolving(null)}
        onResolved={() => {
          setResolving(null);
          setPage(1);
          query.refresh();
        }}
      />
    </div>
  );
}
