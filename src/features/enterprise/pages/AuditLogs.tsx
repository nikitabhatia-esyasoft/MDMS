import { useCallback, useState } from "react";

import { Eye } from "lucide-react";

import DocumentDownloadButton from
  "../../../shared/components/DocumentDownloadButton";

import ExportCsvButton from
  "../../../shared/components/ExportCsvButton";

import { downloadAuditPdf } from
  "../../../shared/services/reportService";

import {
  Input,
  PageHeader,
  Select,
  StatusBadge,
} from "../../../shared/components";

import { useTableQuery } from
  "../../../shared/hooks/useTableQuery";

import type { ListQuery } from
  "../../../shared/types/api";

import type { AuditLog } from
  "../../../shared/types/models";

import type { Column } from
  "../../../shared/types/table";

import EnterpriseTable from
  "../components/EnterpriseTable";

import AuditDetailsModal from
  "../components/AuditDetailsModal";

import { getAuditLogs } from
  "../services/enterpriseService";

import "../styles/audit.css";

const columns: Column<AuditLog>[] = [
  {
    id: "timestamp",
    header: "Timestamp (UTC)",
    accessor: "timestamp",
    sortable: true,
    render: (row) =>
      new Date(row.timestamp).toLocaleString(
        "en-IN",
        {
          timeZone: "UTC",
        },
      ),
  },
  {
    id: "user",
    header: "Actor",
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
    id: "resourceId",
    header: "Resource ID",
    accessor: "resourceId",
    sortable: true,
    render: (row) => (
      <span title={row.resourceId}>
        {row.resourceId.length > 18
          ? `${row.resourceId.slice(0, 15)}...`
          : row.resourceId}
      </span>
    ),
  },
  {
    id: "status",
    header: "Result",
    sortable: true,
    sortKey: "status",
    render: (row) => (
      <StatusBadge status={row.status} />
    ),
  },
];

function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(
    `${value}T00:00:00Z`,
  );

  if (!Number.isFinite(date.getTime())) {
    return null;
  }

  if (
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
}

function getAuditFilters(
  status: string,
  action: string,
  resource: string,
  from: string,
  to: string,
) {
  const start = parseDate(from);

  const end = parseDate(to);

  return {
    status: status || undefined,

    action: action.trim() || undefined,

    resource: resource.trim() || undefined,

    "timestamp:gte":
      start?.toISOString(),

    "timestamp:lt": end
      ? new Date(
          end.getTime() + 86400000,
        ).toISOString()
      : undefined,
  };
}

export default function AuditLogs() {
  const [selectedAudit, setSelectedAudit] =
    useState<AuditLog | null>(null);

  const table = useTableQuery(
    "-timestamp",
    [
      "id",
      "timestamp",
      "userName",
      "action",
      "resource",
      "resourceId",
      "status",
    ],
  );

  const status = table.getFilter("status");

  const action = table.getFilter("action");

  const resource = table.getFilter("resource");

  const from = table.getFilter("from");

  const to = table.getFilter("to");

  const invalidRange = Boolean(
    (from && !parseDate(from)) ||
    (to && !parseDate(to)) ||
    (from && to && from > to),
  );

  const load = useCallback(
    (
      query: ListQuery,
      signal: AbortSignal,
    ) =>
      getAuditLogs(
        {
          ...query,
          filters: {
            ...query.filters,

            ...getAuditFilters(
              status,
              action,
              resource,
              from,
              to,
            ),
          },
        },
        signal,
      ),
    [
      status,
      action,
      resource,
      from,
      to,
    ],
  );

  const exportQuery: ListQuery = {
    search: table.debouncedSearch,

    searchField: "userName",

    sort: table.sortState,

    filters: getAuditFilters(
      status,
      action,
      resource,
      from,
      to,
    ),
  };

  const exportDisabled =
    invalidRange ||
    table.search !== table.debouncedSearch;

  return (
    <div className="enterprise-page table-workspace">
      <PageHeader
        title="Audit Logs"
        subtitle="Review user activities, system operations and recorded changes."
        actions={
          <div className="table-actions">
            <ExportCsvButton
              resource="audit-logs"
              query={exportQuery}
              disabled={exportDisabled}
            />

            <DocumentDownloadButton
              label="Download PDF"
              disabled={exportDisabled}
              download={() =>
                downloadAuditPdf(exportQuery)
              }
            />
          </div>
        }
      />

      <div className="enterprise-filters">
        <Select
          label="Result"
          value={status}
          options={[
            {
              label: "All results",
              value: "",
            },
            {
              label: "Success",
              value: "Success",
            },
            {
              label: "Failed",
              value: "Failed",
            },
          ]}
          onChange={(event) =>
            table.setFilter(
              "status",
              event.target.value,
            )
          }
        />

        <Input
          label="Action"
          placeholder="e.g. Login"
          value={action}
          onChange={(event) =>
            table.setFilter(
              "action",
              event.target.value,
            )
          }
        />

        <Input
          label="Resource"
          placeholder="e.g. Payment"
          value={resource}
          onChange={(event) =>
            table.setFilter(
              "resource",
              event.target.value,
            )
          }
        />

        <Input
          label="From date (UTC)"
          type="date"
          value={from}
          onChange={(event) =>
            table.setFilter(
              "from",
              event.target.value,
            )
          }
        />

        <Input
          label="To date (UTC)"
          type="date"
          value={to}
          onChange={(event) =>
            table.setFilter(
              "to",
              event.target.value,
            )
          }
        />
      </div>

      {invalidRange ? (
        <p
          className="audit-filter-error"
          role="alert"
        >
          Enter a valid date range.
          The start date must not be after
          the end date.
        </p>
      ) : (
        <EnterpriseTable
          load={load}
          columns={columns}
          searchField="userName"
          defaultSort="-timestamp"
          actions={[
            {
              label: "View details",
              icon: <Eye size={16} />,
              onClick: (row) =>
                setSelectedAudit(row),
            },
          ]}
        />
      )}

      <AuditDetailsModal
        audit={selectedAudit}
        onClose={() =>
          setSelectedAudit(null)
        }
      />
    </div>
  );
}