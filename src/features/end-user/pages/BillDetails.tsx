import { useCallback } from "react";

import { useParams, useNavigate } from "react-router-dom";

import BillReceiptButton from "../../payments/components/BillReceiptButton";

import { Printer, ArrowLeft } from "lucide-react";

import TariffBreakdown from "../../billing/components/TariffBreakdown";

import RazorpayPayButton from "../../payments/components/RazorpayPayButton";

import DocumentDownloadButton from "../../../shared/components/DocumentDownloadButton";

import { downloadBillPdf } from "../../../shared/services/reportService";

import {
  PageHeader,
  Button,
  StatCard,
  StatusBadge,
  DataTable,
  Skeleton,
  EmptyState,
} from "../../../shared/components";

import { useIdentity } from "../../auth/context/useIdentity";

import { useFetch } from "../../../shared/hooks/useFetch";

import {
  formatCurrency,
  formatDate,
  formatMonth,
  formatUnits,
} from "../../../shared/utils/format";

import { getBillById, getBillDays } from "../services/consumerService";

import type { BillDay } from "../types/consumer";

import "../consumer.css";
import { useTableQuery } from "../../../shared/hooks/useTableQuery";

import { getList } from "../../../services/api";

export default function BillDetails() {
  const { billId = "" } = useParams();

  const navigate = useNavigate();

  const { userId } = useIdentity("user");

  const table = useTableQuery("date", [
    "date",
    "reading",
    "consumption",
    "cost",
    "notes",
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

  const billFetcher = useCallback(
    (signal: AbortSignal) => getBillById(userId, billId, signal),
    [userId, billId],
  );

  const billQuery = useFetch(billFetcher, Boolean(userId && billId));

  const daysFetcher = useCallback(
    (signal: AbortSignal) =>
      getList<BillDay>(
        "/billDays",
        {
          page,
          pageSize,
          search: debouncedSearch,
          searchField: "notes",
          filters: {
            billId,
          },
          sort: {
            key: sort.replace(/^-/, ""),
            direction: sort.startsWith("-") ? "desc" : "asc",
          },
        },
        signal,
      ),
    [billId, page, pageSize, debouncedSearch, sort],
  );

  const daysQuery = useFetch(daysFetcher, Boolean(billQuery.data));

  const printFetcher = useCallback(
    async (signal: AbortSignal) => {
      const first = await getBillDays(billId, 1, 50, signal);

      const remaining = await Promise.all(
        Array.from({ length: Math.max(0, first.pages - 1) }, (_, index) =>
          getBillDays(billId, index + 2, 50, signal),
        ),
      );

      return [...first.data, ...remaining.flatMap((result) => result.data)];
    },
    [billId],
  );

  const printQuery = useFetch(printFetcher, Boolean(billQuery.data));

  const bill = billQuery.data;

  const columns = [
    {
      id: "date",
      accessor: "date" as const,
      header: "Date",
      render: (row: BillDay) => formatDate(row.date),
    },
    {
      id: "reading",
      accessor: "reading" as const,
      header: "Meter reading",
      sortable: true,
    },
    {
      id: "consumption",
      accessor: "consumption" as const,
      header: "Consumption",
      render: (row: BillDay) => formatUnits(row.consumption),
    },
    {
      id: "energyCharge",
      accessor: "energyCharge" as const,
      header: "Energy",
      render: (row: BillDay) =>
        row.energyCharge === undefined ? "—" : formatCurrency(row.energyCharge),
    },
    {
      id: "fixedCharge",
      accessor: "fixedCharge" as const,
      header: "Fixed charge",
      render: (row: BillDay) =>
        row.fixedCharge === undefined ? "—" : formatCurrency(row.fixedCharge),
    },
    {
      id: "taxAmount",
      accessor: "taxAmount" as const,
      header: "Tax",
      render: (row: BillDay) =>
        row.taxAmount === undefined ? "—" : formatCurrency(row.taxAmount),
    },
    {
      id: "lateFee",
      accessor: "lateFee" as const,
      header: "Late fee",
      render: (row: BillDay) =>
        row.lateFee === undefined ? "—" : formatCurrency(row.lateFee),
    },
    {
      id: "cost",
      accessor: "cost" as const,
      header: "Cost",
      render: (row: BillDay) => formatCurrency(row.cost),
    },
  ];

  if (billQuery.loading) {
    return <Skeleton count={5} height={90} />;
  }

  if (billQuery.error) {
    return (
      <EmptyState
        title="Unable to load bill"
        action={<Button onClick={billQuery.refresh}>Try again</Button>}
      />
    );
  }

  if (!bill) {
    return (
      <EmptyState
        title="Bill not found"
        description="This bill is unavailable for the selected consumer."
        action={
          <Button onClick={() => navigate("/user/bills")}>Back to bills</Button>
        }
      />
    );
  }

  return (
    <div className="consumer-page bill-print-area">
      <div className="no-print">
        <Button
          variant="ghost"
          icon={<ArrowLeft size={16} />}
          onClick={() => navigate("/user/bills")}
        >
          Back to bills
        </Button>
      </div>

      <PageHeader
        title={`Bill — ${formatMonth(bill.month)}`}
        subtitle={`Bill ID: ${bill.id}`}
        actions={
          <div className="table-actions no-print">
            <DocumentDownloadButton
              label="Download PDF"
              download={() => downloadBillPdf(billId)}
            />
            {bill.status === "Paid" && (
              <BillReceiptButton key={bill.id} billId={bill.id} />
            )}
            <Button
              variant="secondary"
              icon={<Printer size={16} />}
              disabled={
                printQuery.loading ||
                Boolean(printQuery.error) ||
                !printQuery.data
              }
              onClick={() => window.print()}
            >
              Print
            </Button>
            {bill.status !== "Paid" && (
              <RazorpayPayButton
                key={`${userId}:${bill.id}`}
                billId={bill.id}
                disabled={
                  bill.status !== "Pending" && bill.status !== "Overdue"
                }
                onPaid={() => billQuery.refresh()}
              />
            )}
          </div>
        }
      />

      <div className="stats-grid">
        <StatCard label="Bill amount" value={formatCurrency(bill.amount)} />

        <StatCard label="Consumption" value={formatUnits(bill.consumption)} />

        <StatCard label="Due date" value={formatDate(bill.dueDate)} />
      </div>

      <section className="consumer-panel">
        <div className="bill-summary-row">
          <div>
            <h3>Meter</h3>
            <p>{bill.meterId}</p>
          </div>

          <div>
            <h3>Billing month</h3>
            <p>{formatMonth(bill.month)}</p>
          </div>

          <div>
            <h3>Payment status</h3>
            <StatusBadge status={bill.status} />
          </div>
        </div>
      </section>

      <TariffBreakdown billId={billId} />

      <section className="consumer-panel no-print">
        <h2>Daily consumption breakdown</h2>

        <DataTable<BillDay>
          columns={columns}
          data={daysQuery.data?.data ?? []}
          getRowId={(row) => row.id}
          loading={daysQuery.loading}
          error={daysQuery.error}
          page={page}
          pageSize={pageSize}
          totalItems={daysQuery.data?.items ?? 0}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search reading notes..."
          sort={table.sortState}
          onSortChange={table.setSortState}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </section>

      {printQuery.error && (
        <div className="consumer-note no-print">
          Unable to prepare printable bill.
          <Button onClick={printQuery.refresh}>Retry</Button>
        </div>
      )}

      <section className="print-only">
        <h2>Complete daily consumption breakdown</h2>

        <table className="print-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Reading</th>
              <th>Consumption</th>
              <th>Cost</th>
            </tr>
          </thead>

          <tbody>
            {(printQuery.data ?? []).map((row) => (
              <tr key={row.id}>
                <td>{formatDate(row.date)}</td>
                <td>{row.reading}</td>
                <td>{formatUnits(row.consumption)}</td>
                <td>{formatCurrency(row.cost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
