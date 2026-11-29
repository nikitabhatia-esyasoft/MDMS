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

import { useAuth } from "../../auth/context/useAuth";

import { useFetch } from "../../../shared/hooks/useFetch";

import { getReadingDateRange } from "../../../shared/utils/dateRange";

import type { ReadingRange } from "../../../shared/utils/dateRange";

import { formatDate, formatUnits } from "../../../shared/utils/format";

import {
  getConsumerMeters,
  getMeterReadings,
} from "../services/consumerService";

import { getConsumptionSeries } from "../services/consumptionService";

import type { BillDay } from "../types/consumer";

import "../consumer.css";

export default function MeterData() {
  const { session } = useAuth();

  const userId = session?.userId ?? "";

  const [meterId, setMeterId] = useState("");

  const [range, setRange] = useState<ReadingRange>("week");

  const [referenceDate, setReferenceDate] = useState("2026-11-29");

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

  const { from, to } = getReadingDateRange(range, referenceDate);

  const chartFetcher = useCallback(
    (signal: AbortSignal) => getConsumptionSeries(selectedId, range, signal),
    [selectedId, range],
  );

  const chartQuery = useFetch(chartFetcher, Boolean(selectedId));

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
      id: "data",
      key: "date" as const,
      header: "Date",
      render: (row: BillDay) => formatDate(row.date),
    },
    {
      id: "reading",
      key: "reading" as const,
      header: "Meter reading",
    },
    {
      id: "consumption",
      key: "consumption" as const,
      header: "Difference",
      render: (row: BillDay) => formatUnits(row.consumption),
    },
    {
      id: "notes",
      key: "notes" as const,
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
              label: meter.meterNumber ?? meter.id,
              value: meter.id,
            }))}
            onChange={(event) => {
              setMeterId(event.target.value);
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
            onChange={(event) => {
              if (event.target.value) {
                setReferenceDate(event.target.value);
                setPage(1);
              }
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
            subtitle="Available current and previous period chart series"
            loading={chartQuery.loading}
            error={chartQuery.error}
            empty={!chartQuery.data?.length}
          >
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={chartQuery.data ?? []}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-chart-grid)"
                  vertical={false}
                />

                <XAxis dataKey="label" stroke="var(--color-text-muted)" />

                <YAxis unit=" kWh" stroke="var(--color-text-muted)" />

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
              {formatDate(from)} – {formatDate(to)}
            </p>

            <DataTable<BillDay>
              columns={columns}
              data={readingsQuery.data?.data ?? []}
              getRowId={(row) => row.id}
              loading={readingsQuery.loading}
              error={readingsQuery.error}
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
