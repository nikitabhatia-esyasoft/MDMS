import { useCallback, useState } from "react";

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

import { useDemoIdentity } from "../../auth/context/useDemoIdentity";

import { useFetch } from "../../../shared/hooks/useFetch";

import { getReadingDateRange } from "../../../shared/utils/dateRange";

import type { ReadingRange } from "../../../shared/utils/dateRange";

import { formatDate, formatUnits } from "../../../shared/utils/format";

import {
  getConsumerMeters,
  getMeterReadings,
} from "../services/consumerService";

import { getLatestReadingDate, getReadingComparisonSeries } from "../services/consumptionService";

import type { BillDay } from "../types/consumer";

import "../consumer.css";

export default function MeterData() {
  const { userId } = useDemoIdentity("user");

  const [meterId, setMeterId] = useState("");

  const [range, setRange] = useState<ReadingRange>("week");

  const [date, setDate] = useState("");

  const [page, setPage] = useState(1);

  const [pageSize, setPageSize] = useState(10);

  const meterFetcher = useCallback(
    (signal: AbortSignal) => getConsumerMeters(userId, signal),
    [userId],
  );

  const meterQuery = useFetch(meterFetcher, Boolean(userId));

  const selectedMeter =
    meterQuery.data?.find((meter) => meter.id === meterId) ??
    meterQuery.data?.[0];

  const selectedId = selectedMeter?.id ?? "";

  const latestFetcher = useCallback((signal: AbortSignal) => getLatestReadingDate(selectedId, signal), [selectedId]);
  const latest = useFetch(latestFetcher, Boolean(selectedId));
  const referenceDate = date || latest.data || "";
  const { from, to } = referenceDate ? getReadingDateRange(range, referenceDate) : { from: "", to: "" };

  const chartFetcher = useCallback(
    (signal: AbortSignal) => getReadingComparisonSeries(selectedId, range, referenceDate, signal),
    [selectedId, range, referenceDate],
  );

  const chartQuery = useFetch(chartFetcher, Boolean(selectedId && referenceDate));

  const readingsFetcher = useCallback(
    (signal: AbortSignal) =>
      getMeterReadings(selectedId, from, to, page, pageSize, signal),
    [selectedId, from, to, page, pageSize],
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
    },
    {
      id: "reading",
      accessor: "reading" as const,
      header: "Meter reading",
    },
    {
      id: "consumption",
      accessor: "consumption" as const,
      header: "Difference",
      render: (row: BillDay) => formatUnits(row.consumption),
    },
    {
      id: "notes",
      accessor: "notes" as const,
      header: "Notes",
      render: (row: BillDay) => row.notes ?? "—",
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
            onChange={(event) => {
              setMeterId(event.target.value);
              setDate("");
              setPage(1);
            }}
          />

          <Select
            label="Time range"
            value={range}
            options={[
              { label: "Day", value: "day" },
              { label: "Week", value: "week" },
              { label: "Month", value: "month" },
            ]}
            onChange={(event) => {
              setRange(event.target.value as ReadingRange);

              setPage(1);
            }}
          />

          <Input
            label="Readings ending on"
            type="date"
            value={referenceDate}
            disabled={!selectedId}
            onChange={(event) => {
              setDate(event.target.value);
              setPage(1);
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
            subtitle="Compare daily usage for the selected dates against the previous period."
            height={320}
            loading={latest.loading || chartQuery.loading}
            error={latest.error || chartQuery.error}
            empty={!chartQuery.data?.length}
          >
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={chartQuery.data ?? []} margin={{ top: 12, right: 12 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-chart-grid)"
                  vertical={false}
                />

                <XAxis tick={{ fontSize: 12 }} dataKey="label" stroke="var(--color-text-muted)" />

                <YAxis width="auto" tick={{ fontSize: 12 }} unit=" kWh" stroke="var(--color-text-muted)" />

                <Tooltip />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="units"
                  name="Current period"
                  stroke="var(--color-chart-primary)"
                  strokeWidth={2}
                />

                <Line
                  type="monotone"
                  dataKey="previousUnits"
                  name="Previous period"
                  stroke="var(--color-chart-secondary)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <section className="consumer-panel">
            <h2>Meter readings</h2>

            <p className="consumer-muted">
              {from && to ? `${formatDate(from)} – ${formatDate(to)}` : "Select a date to view readings."}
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
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </section>
        </>
      )}
    </div>
  );
}
