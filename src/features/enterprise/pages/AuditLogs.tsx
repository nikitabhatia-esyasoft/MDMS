import { useCallback } from "react";
import DocumentDownloadButton from "../../../shared/components/DocumentDownloadButton";
import { downloadAuditPdf } from "../../../shared/services/reportService";
import {
  Input,
  PageHeader,
  Select,
  StatusBadge,
} from "../../../shared/components";

import { useTableQuery } from "../../../shared/hooks/useTableQuery";

import type { ListQuery } from "../../../shared/types/api";

import type { AuditLog } from "../../../shared/types/models";

import type { Column } from "../../../shared/types/table";

import EnterpriseTable from "../components/EnterpriseTable";

import { getAuditLogs } from "../services/enterpriseService";
import ExportCsvButton from "../../../shared/components/ExportCsvButton";

const columns: Column<AuditLog>[] = [
  {
    id: "timestamp",
    header: "Timestamp (UTC)",
    accessor: "timestamp",
    sortable: true,
    render: (row) =>
      new Date(row.timestamp).toLocaleString("en-IN", { timeZone: "UTC" }),
  },
  {
    id: "user",
    header: "User",
    accessor: "userName",
    sortable: true,
  },
  {
    id: "action",
    header: "Action",
    accessor: "action",
    sortable: true,
  },
  {
    id: "resource",
    header: "Resource",
    accessor: "resource",
    sortable: true,
  },
  {
    id: "status",
    header: "Status",
    sortable: true,
    sortKey: "status",
    render: (row) => <StatusBadge status={row.status} />,
  },
];

function getAuditFilters(status: string, date: string) {
  const start = new Date(`${date}T00:00:00Z`);

  const validDate =
    /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(start.getTime());

  const end = new Date(start.getTime() + 86400000);

  return {
    status: status || undefined,

    "timestamp:gte": validDate ? start.toISOString() : undefined,

    "timestamp:lt": validDate ? end.toISOString() : undefined,
  };
}

export default function AuditLogs() {
  const table = useTableQuery("-timestamp", [
    "id",
    "timestamp",
    "userName",
    "action",
    "resource",
    "status",
  ]);

  const status = table.getFilter("status");

  const date = table.getFilter("date");

  const load = useCallback(
    (query: ListQuery, signal: AbortSignal) =>
      getAuditLogs(
        {
          ...query,
          filters: {
            ...query.filters,
            ...getAuditFilters(status, date),
          },
        },
        signal,
      ),
    [status, date],
  );

  return (
    <div className="enterprise-page table-workspace">
      <PageHeader
        title="Audit Logs"
        subtitle="Review recorded actions and their outcomes."
        actions={
          <div className="table-actions">
            <ExportCsvButton
              resource="audit-logs"
              query={{
                search: table.debouncedSearch,
                searchField: "userName",
                sort: table.sortState,
                filters: getAuditFilters(status, date),
              }}
              disabled={table.search !== table.debouncedSearch}
            />

            <DocumentDownloadButton
              label="Download PDF"
              disabled={table.search !== table.debouncedSearch}
              download={() =>
                downloadAuditPdf({
                  search: table.debouncedSearch,
                  searchField: "userName",
                  sort: table.sortState,
                  filters: getAuditFilters(status, date),
                })
              }
            />
          </div>
        }
      />

      <div className="enterprise-filters">
        <Select
          label="Status"
          value={status}
          options={[
            { label: "All statuses", value: "" },
            { label: "Success", value: "Success" },
            { label: "Failed", value: "Failed" },
          ]}
          onChange={(event) => table.setFilter("status", event.target.value)}
        />

        <Input
          label="Date (UTC)"
          type="date"
          value={date}
          onChange={(event) => table.setFilter("date", event.target.value)}
        />
      </div>

      <EnterpriseTable
        load={load}
        columns={columns}
        searchField="userName"
        defaultSort="-timestamp"
      />
    </div>
  );
}
