import { useCallback } from "react";
import { useTableQuery } from "../../../shared/hooks/useTableQuery";

import { getList } from "../../../services/api";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import {
  PageHeader,
  ChartCard,
  Select,
  Input,
  DataTable,
  EmptyState,
} from "../../../shared/components";

import { useIdentity } from "../../auth/context/useIdentity";

import { useFetch } from "../../../shared/hooks/useFetch";

import {
  dateInIndia,
  formatReadingPeriod,
  getReadingComparison,
  isReadingDate,
} from "../../../shared/utils/dateRange";

import type { ReadingRange } from "../../../shared/utils/dateRange";

import { formatDate, formatUnits } from "../../../shared/utils/format";

import { getConsumerMeters } from "../services/consumerService";

import {
  getLatestReadingDate,
  getReadingComparisonSeries,
} from "../services/consumptionService";

import type { BillDay } from "../types/consumer";

import "../consumer.css";

export default function MeterData() {
  const { userId } = useIdentity("user");

  //const [meterId, setMeterId] = useState("");

  // const [range, setRange] = useState<ReadingRange>("week");

  //const [date, setDate] = useState("");

  //const [page, setPage] = useState(1);

  //const [pageSize, setPageSize] = useState(10);

  const table = useTableQuery("-date", [
    "date",
    "reading",
    "consumption",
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

  const meterId = table.getFilter("meterId");

  const rawRange = table.getFilter("range");

  const range: ReadingRange =
    rawRange === "day" || rawRange === "month" || rawRange === "year"
      ? rawRange
      : "week";

  const rawDate = table.getFilter("date");

  const date = isReadingDate(rawDate) ? rawDate : "";

  const meterFetcher = useCallback(
    (signal: AbortSignal) => getConsumerMeters(userId, signal),
    [userId],
  );

  const meterQuery = useFetch(meterFetcher, Boolean(userId));

  const selectedMeter =
    meterQuery.data?.find((meter) => meter.id === meterId) ??
    meterQuery.data?.[0];

  const selectedId = selectedMeter?.id ?? "";

  const latestFetcher = useCallback(
    (signal: AbortSignal) => getLatestReadingDate(selectedId, signal),
    [selectedId],
  );
  const latest = useFetch(latestFetcher, Boolean(selectedId));
  const referenceDate = date || latest.data || "";
  const periods = referenceDate ? getReadingComparison(range, referenceDate) : null;
  const { from, to } = periods?.current ?? { from: "", to: "" };
  const currentPeriod = periods ? formatReadingPeriod(periods.current) : "";
  const previousPeriod = periods ? formatReadingPeriod(periods.previous) : "";

  const chartFetcher = useCallback(
    (signal: AbortSignal) =>
      getReadingComparisonSeries(selectedId, range, referenceDate, signal),
    [selectedId, range, referenceDate],
  );

  const chartQuery = useFetch(
    chartFetcher,
    Boolean(selectedId && referenceDate),
  );

  const readingsFetcher = useCallback(
    (signal: AbortSignal) =>
      getList<BillDay>(
        "/billDays",
        {
          page,
          pageSize,
          search: debouncedSearch,
          searchField: "notes",
          filters: {
            meterId: selectedId,
            "date:gte": from,
            "date:lte": to,
          },
          sort: {
            key: sort.replace(/^-/, ""),
            direction: sort.startsWith("-") ? "desc" : "asc",
          },
        },
        signal,
      ),
    [selectedId, from, to, page, pageSize, debouncedSearch, sort],
  );

  const readingsQuery = useFetch(
    readingsFetcher,
    Boolean(selectedId && referenceDate),
  );

  const columns = [
    {
      id: "date",
      accessor: "date" as const,
      header: "Date",
      render: (row: BillDay) => formatDate(row.date),
      sortable: true,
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
      header: "Difference",
      render: (row: BillDay) => formatUnits(row.consumption),
      sortable: true,
    },
    {
      id: "notes",
      accessor: "notes" as const,
      header: "Notes",
      render: (row: BillDay) => row.notes ?? "â€”",
    },
  ];

  return (
    <div className="consumer-page">
      <PageHeader
        title="Meter Data"
        subtitle="Analyse electricity usage and historical meter readings."
      />

      <section className="consumer-panel">
        <div className="consumer-filters">
          <Select
            label="Meter"
            value={selectedId}
            options={(meterQuery.data ?? []).map((meter) => ({
              label: meter.id,
              value: meter.id,
            }))}
            onChange={(event) =>
              table.update({
                meterId: event.target.value,
                date: undefined,
              })
            }
          />

          <Select
            label="Time range"
            value={range}
            options={[
              { label: "Day", value: "day" },
              { label: "Week", value: "week" },
              { label: "Month", value: "month" },
              { label: "Year", value: "year" },
            ]}
            onChange={(event) => table.setFilter("range", event.target.value)}
          />

          <Input
            label="Reference date"
            type="date"
            min="1900-01-01"
            max={dateInIndia()}
            value={referenceDate}
            disabled={!selectedId}
            onChange={(event) => {
              const value = event.target.value;
              if (!value || isReadingDate(value)) table.setFilter("date", value);
            }}
          />
        </div>
      </section>

      {meterQuery.error ? (
        <EmptyState
          title="Unable to load meters"
          description={meterQuery.error}
        />
      ) : !meterQuery.loading && !selectedMeter ? (
        <EmptyState title="No meters available" />
      ) : (
        <>
          <ChartCard
            title="Consumption comparison"
            subtitle={currentPeriod ? currentPeriod + " (IST)" : undefined}
            height={320}
            loading={latest.loading || chartQuery.loading}
            error={latest.error || chartQuery.error}
            empty={!chartQuery.data?.length}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartQuery.data ?? []}
                margin={{ top: 12, right: 12 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-chart-grid)"
                  vertical={false}
                />

                <XAxis
                  tick={{ fontSize: 12 }}
                  dataKey="label"
                  stroke="var(--color-text-muted)"
                />

                <YAxis
                  width="auto"
                  tick={{ fontSize: 12 }}
                  unit=" kWh"
                  stroke="var(--color-text-muted)"
                />

                <Tooltip />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="units"
                  name={currentPeriod}
                  stroke="var(--color-chart-primary)"
                  strokeWidth={2}
                  connectNulls={false}
                  isAnimationActive={false}
                />

                <Line
                  type="monotone"
                  dataKey="previousUnits"
                  name={previousPeriod}
                  stroke="var(--color-chart-secondary)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  connectNulls={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <section className="consumer-panel">
            <h2>Meter readings</h2>

            <p className="consumer-muted">
              {from && to
                ? `${formatDate(from)} â€“ ${formatDate(to)}`
                : "Select a date to view readings."}
            </p>

            <DataTable<BillDay>
              columns={columns}
              data={readingsQuery.data?.data ?? []}
              getRowId={(row) => row.id}
              loading={latest.loading || readingsQuery.loading}
              error={latest.error || readingsQuery.error}
              page={page}
              pageSize={pageSize}
              totalItems={readingsQuery.data?.items ?? 0}
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Search reading notes..."
              sort={table.sortState}
              onSortChange={table.setSortState}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </section>
        </>
      )}
    </div>
  );
}
