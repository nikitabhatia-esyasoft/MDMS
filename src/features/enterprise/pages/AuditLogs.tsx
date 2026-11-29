import { useCallback, useState } from "react";
import { Input, PageHeader, Select, StatusBadge } from "../../../shared/components";
import type { ListQuery } from "../../../shared/types/api";
import type { AuditLog } from "../../../shared/types/models";
import type { Column } from "../../../shared/types/table";
import EnterpriseTable from "../components/EnterpriseTable";
import { getAuditLogs } from "../services/enterpriseService";

const columns: Column<AuditLog>[] = [
  { id: "id", header: "Log ID", accessor: "id" },
  { id: "timestamp", header: "Timestamp (UTC)", accessor: "timestamp", sortable: true, render: row => new Date(row.timestamp).toLocaleString("en-IN", { timeZone: "UTC" }) },
  { id: "user", header: "User", accessor: "userName", sortable: true },
  { id: "action", header: "Action", accessor: "action" },
  { id: "resource", header: "Resource", accessor: "resource" },
  { id: "status", header: "Status", render: row => <StatusBadge status={row.status} /> },
];

export default function AuditLogs() {
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");
  const load = useCallback((query: ListQuery, signal: AbortSignal) => getAuditLogs({
    ...query, filters: { status: status || undefined, "timestamp:startsWith": date || undefined },
  }, signal), [status, date]);
  return <div className="enterprise-page">
    <PageHeader title="Audit Logs" subtitle="Review recorded actions and their outcomes." />
    <div className="enterprise-filters">
      <Select label="Status" value={status} options={[
        { label: "All statuses", value: "" }, { label: "Success", value: "Success" }, { label: "Failed", value: "Failed" },
      ]} onChange={event => setStatus(event.target.value)} />
      <Input label="Date (UTC)" type="date" value={date} onChange={event => setDate(event.target.value)} />
    </div>
    <EnterpriseTable key={JSON.stringify([status, date])} load={load} columns={columns} searchField="userName" />
  </div>;
}
