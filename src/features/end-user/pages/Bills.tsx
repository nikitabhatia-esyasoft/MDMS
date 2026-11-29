import { useCallback, useState } from "react";

import { useNavigate, useSearchParams } from "react-router-dom";

import {
  PageHeader,
  DataTable,
  StatusBadge,
  Select,
  Button,
  Input,
  EmptyState,
} from "../../../shared/components";

import { useAuth } from "../../auth/context/useAuth";

import { useFetch } from "../../../shared/hooks/useFetch";

import { useDebounce } from "../../../shared/hooks/useDebounce";

import {
  formatCurrency,
  formatDate,
  formatMonth,
} from "../../../shared/utils/format";

import { getConsumerBills } from "../services/consumerService";

import type { Bill, BillStatus } from "../types/consumer";

import "../consumer.css";

type StatusFilter = "" | BillStatus | "unpaid";

export default function Bills() {
  const navigate = useNavigate();

  const { session } = useAuth();

  const userId = session?.userId ?? "";

  const [params, setParams] = useSearchParams();

  const status = (params.get("status") ?? "") as StatusFilter;

  const [page, setPage] = useState(1);

  const [pageSize, setPageSize] = useState(10);

  const [search, setSearch] = useState("");

  const [sort, setSort] = useState("-month");

  const debouncedSearch = useDebounce(search);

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
      key: "month" as const,
      header: "Billing month",
      render: (bill: Bill) => formatMonth(bill.month),
    },
    {
      id: "meterId",
      key: "meterId" as const,
      header: "Meter",
    },
    {
      id: "amount",
      key: "amount" as const,
      header: "Amount",
      render: (bill: Bill) => formatCurrency(bill.amount),
    },
    {
      id: "dueDate",
      key: "dueDate" as const,
      header: "Due date",
      render: (bill: Bill) => formatDate(bill.dueDate),
    },
    {
      id: "status",
      key: "status" as const,
      header: "Status",
      render: (bill: Bill) => <StatusBadge status={bill.status} />,
    },
    {
      id: "actions",
      key: "id" as const,
      header: "Actions",
      render: (bill: Bill) => (
        <div className="table-actions">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => navigate(`/user/bills/${bill.id}`)}
          >
            View
          </Button>

          {bill.status !== "Paid" && (
            <Button
              size="sm"
              onClick={() => navigate(`/user/bills/${bill.id}`)}
            >
              Pay
            </Button>
          )}
        </div>
      ),
    },
  ];

  if (!userId) {
    return <EmptyState title="Select a consumer account" />;
  }

  return (
    <div className="consumer-page">
      <PageHeader
        title="My Bills"
        subtitle="View your complete electricity billing history."
        actions={
          <Button variant="secondary" onClick={refresh}>
            Refresh
          </Button>
        }
      />

      <section className="consumer-panel">
        <div className="consumer-filters">
          <Input
            label="Search billing month"
            placeholder="YYYY-MM"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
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
            onChange={(event) => {
              const next = new URLSearchParams(params);

              if (event.target.value) {
                next.set("status", event.target.value);
              } else {
                next.delete("status");
              }

              setParams(next);
              setPage(1);
            }}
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
            ]}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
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
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </section>

      <div className="consumer-note">
        Bills are generated on the first day of every month.
      </div>
    </div>
  );
}
