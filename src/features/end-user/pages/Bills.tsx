import { useCallback } from "react";

import { useNavigate } from "react-router-dom";

import {
  PageHeader,
  DataTable,
  StatusBadge,
  Select,
  Button,
  Input,
  EmptyState,
} from "../../../shared/components";

import { useIdentity } from "../../auth/context/useIdentity";

import BillingDashboardWidget from "../../billing/components/BillingDashboardWidget";

import { useFetch } from "../../../shared/hooks/useFetch";

import {
  formatCurrency,
  formatDate,
  formatMonth,
} from "../../../shared/utils/format";

import { getConsumerBills } from "../services/consumerService";

import type { Bill, BillStatus } from "../types/consumer";

import "../consumer.css";
import { useTableQuery } from "../../../shared/hooks/useTableQuery";

type StatusFilter = "" | BillStatus | "unpaid";

export default function Bills() {
  const navigate = useNavigate();

  const { userId } = useIdentity("user");

  const table = useTableQuery("-month", [
    "month",
    "amount",
    "dueDate",
    "meterId",
    "status",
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
    setSort,
  } = table;

  const status = table.getFilter("status") as StatusFilter;

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getConsumerBills(
        userId,
        {
          page,
          pageSize,
          status: status || undefined,
          search: debouncedSearch,
          sort,
        },
        signal,
      ),
    [userId, page, pageSize, status, debouncedSearch, sort],
  );

  const { data, loading, error, refresh } = useFetch(fetcher, Boolean(userId));

  const columns = [
    {
      id: "month",
      accessor: "month" as const,
      header: "Billing month",
      render: (bill: Bill) => formatMonth(bill.month),
      sortable: true,
    },
    {
      id: "meterId",
      accessor: "meterId" as const,
      header: "Meter",
      sortable: true,
    },
    {
      id: "amount",
      accessor: "amount" as const,
      header: "Amount",
      render: (bill: Bill) => formatCurrency(bill.amount),
      sortable: true,
    },
    {
      id: "dueDate",
      accessor: "dueDate" as const,
      header: "Due date",
      render: (bill: Bill) => formatDate(bill.dueDate),
      sortable: true,
    },
    {
      id: "status",
      accessor: "status" as const,
      header: "Status",
      render: (bill: Bill) => <StatusBadge status={bill.status} />,
    },
    {
      id: "actions",
      accessor: "id" as const,
      header: "Actions",
      render: (bill: Bill) => (
        <div className="table-actions">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => navigate(`/user/bills/${bill.id}`)}
          >
            {bill.status === "Paid" ? "View" : "Pay"}
          </Button>
        </div>
      ),
    },
  ];

  if (!userId) {
    return <EmptyState title="Select a consumer account" />;
  }

  return (
    <div className="consumer-page table-workspace">
      <PageHeader
        title="My Bills"
        subtitle="View your complete electricity billing history."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => navigate("/user/payments")}
            >
              Payment history
            </Button>
            <Button variant="secondary" onClick={refresh}>
              Refresh
            </Button>
          </>
        }
      />

      <BillingDashboardWidget />

      <section className="consumer-panel table-workspace-content">
        <div className="consumer-filters">
          <Input
            label="Search billing month"
            placeholder="YYYY-MM"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <Select
            label="Bill status"
            value={status}
            options={[
              {
                label: "All statuses",
                value: "",
              },
              {
                label: "Unpaid",
                value: "unpaid",
              },
              {
                label: "Pending",
                value: "Pending",
              },
              {
                label: "Paid",
                value: "Paid",
              },
              {
                label: "Overdue",
                value: "Overdue",
              },
            ]}
            onChange={(event) => table.setFilter("status", event.target.value)}
          />

          <Select
            label="Sort by"
            value={sort}
            options={[
              {
                label: "Latest first",
                value: "-month",
              },
              {
                label: "Oldest first",
                value: "month",
              },
              {
                label: "Highest amount",
                value: "-amount",
              },
              {
                label: "Lowest amount",
                value: "amount",
              },
              { label: "Earliest due date", value: "dueDate" },
              { label: "Latest due date", value: "-dueDate" },
              { label: "Meter ID", value: "meterId" },
              { label: "Bill status", value: "status" },
            ]}
            onChange={(event) => setSort(event.target.value)}
          />
        </div>

        <DataTable<Bill>
          data={data?.data ?? []}
          columns={columns}
          getRowId={(bill) => bill.id}
          loading={loading}
          error={error}
          page={page}
          pageSize={pageSize}
          totalItems={data?.items ?? 0}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </section>

      <div className="consumer-note">
        Bills are generated on the first day of every month.
      </div>
    </div>
  );
}
