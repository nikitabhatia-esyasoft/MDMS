import { useCallback, useState } from "react";

import AcknowledgeAlertDialog from "../../../shared/components/AcknowledgeAlertDialog";

import AlertLifecycleDetails from "../../../shared/components/AlertLifecycleDetails";

import { useAlertRefresh } from "../../../shared/hooks/useAlertRefresh";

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

import { formatDateTime } from "../../../shared/utils/format";

import { useZoneId } from "../hooks/useZoneId";

import { getZoneAlerts } from "../services/zoneService";

import type { ZoneAlert } from "../types/zone";
import { useTableQuery } from "../../../shared/hooks/useTableQuery";
import { usePermissions } from "../../../shared/permissions/usePermissions";
import { PERMISSIONS } from "../../../shared/permissions/permissions";

import "../zone.css";

export default function Alerts() {
  const { can } = usePermissions();
  const canManageAlerts = can(PERMISSIONS.ALERTS_MANAGE);
  const zone = useZoneId();

  const zoneId = zone.zoneId;

  //const [severity, setSeverity] = useState("");

  // const [status, setStatus] = useState("");

  // const [page, setPage] = useState(1);

  // const [pageSize, setPageSize] = useState(10);

  const [selected, setSelected] = useState<ZoneAlert | null>(null);

  const [resolving, setResolving] = useState<ZoneAlert | null>(null);

  const [acknowledging, setAcknowledging] = useState<ZoneAlert | null>(null);

  const table = useTableQuery("-createdAt", [
    "id",
    "title",
    "meterId",
    "severity",
    "status",
    "createdAt",
  ]);

  const {
    page,
    pageSize,
    search,
    debouncedSearch,
    sort,
    setPage,
    setPageSize,
    setSearch,
  } = table;

  const severity = table.getFilter("severity");

  const status = table.getFilter("status");

  const setSeverity = (value: string) => table.setFilter("severity", value);

  const setStatus = (value: string) => table.setFilter("status", value);

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getZoneAlerts(
        zoneId,
        {
          page,
          pageSize,
          severity,
          status,
          search: debouncedSearch,
          sort,
        },
        signal,
      ),
    [zoneId, page, pageSize, severity, status, debouncedSearch, sort],
  );

  const query = useFetch(fetcher, Boolean(zoneId));

  useAlertRefresh(
    query.refresh,
    Boolean(zoneId) &&
      !query.loading &&
      !selected &&
      !acknowledging &&
      !resolving,
    15000,
  );

  const columns = [
    {
      id: "title",
      accessor: "title" as const,
      header: "Alert",
      sortable: true,
    },
    {
      id: "meterId",
      accessor: "meterId" as const,
      header: "Meter",
      sortable: true,
    },
    {
      id: "severity",
      accessor: "severity" as const,
      header: "Severity",
      render: (alert: ZoneAlert) => <StatusBadge status={alert.severity} />,
      sortable: true,
    },
    {
      id: "status",
      accessor: "status" as const,
      header: "Status",
      render: (alert: ZoneAlert) => <StatusBadge status={alert.status} />,
      sortable: true,
    },
    {
      id: "createdAt",
      accessor: "createdAt" as const,
      header: "Date",
      render: (alert: ZoneAlert) => formatDateTime(alert.createdAt),
      sortable: true,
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

          {canManageAlerts && alert.status === "Open" && (
            <Button size="sm" onClick={() => setAcknowledging(alert)}>
              Acknowledge
            </Button>
          )}

          {canManageAlerts &&
            alert.status !== "Resolved" &&
            alert.status === "Acknowledged" && (
            <Button size="sm" onClick={() => setResolving(alert)}>
              Resolve
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="zone-page table-workspace">
      <PageHeader
        title="Zone Alerts"
        subtitle="Monitor operational issues within your zone."
        actions={
          <Button variant="secondary" onClick={query.refresh}>
            Refresh
          </Button>
        }
      />

      <section className="zone-panel table-workspace-content">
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
              { label: "Warning", value: "Warning" },
              { label: "Info", value: "Info" },
            ]}
            onChange={(event) => setSeverity(event.target.value)}
          />

          <Select
            label="Status"
            value={status}
            options={[
              { label: "All", value: "" },
              { label: "Open", value: "Open" },
              {
                label: "Acknowledged",
                value: "Acknowledged",
              },
              { label: "Resolved", value: "Resolved" },
            ]}
            onChange={(event) => setStatus(event.target.value)}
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
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search alert title..."
          sort={table.sortState}
          onSortChange={table.setSortState}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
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

            <p>Date: {formatDateTime(selected.createdAt)}</p>

            <AlertLifecycleDetails key={selected.id} alertId={selected.id} />

            <Button variant="secondary" onClick={() => setSelected(null)}>
              Close
            </Button>
          </div>
        )}
      </Modal>
      <AcknowledgeAlertDialog
        alert={acknowledging}
        onCancel={() => setAcknowledging(null)}
        onAcknowledged={() => {
          setAcknowledging(null);

          setPage(1);

          query.refresh();
        }}
      />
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
