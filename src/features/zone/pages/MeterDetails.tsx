import { useCallback } from "react";

import { useNavigate, useParams } from "react-router-dom";

import {
  PageHeader,
  StatCard,
  StatusBadge,
  DataTable,
  Button,
  EmptyState,
  Skeleton,
} from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import { useTableQuery } from "../../../shared/hooks/useTableQuery";

import { getList } from "../../../services/api";

import { formatDate, formatUnits } from "../../../shared/utils/format";

import { useZoneId } from "../hooks/useZoneId";

import { getMeterById } from "../services/zoneService";

import ZoneConsumptionChart from "../components/ZoneConsumptionChart";

import type { BillDay } from "../../end-user/types/consumer";

import "../zone.css";

export default function MeterDetails() {
  const { meterId = "" } = useParams();

  const navigate = useNavigate();

  const zone = useZoneId();

  const zoneId = zone.zoneId;

  // const [page, setPage] =
  //   useState(1);

  // const [pageSize, setPageSize] =
  //   useState(10);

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

  const meterFetcher = useCallback(
    (signal: AbortSignal) => getMeterById(zoneId, meterId, signal),
    [zoneId, meterId],
  );

  const meterQuery = useFetch(meterFetcher, Boolean(zoneId && meterId));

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
            meterId,
          },
          sort: {
            key: sort.replace(/^-/, ""),
            direction: sort.startsWith("-") ? "desc" : "asc",
          },
        },
        signal,
      ),
    [meterId, page, pageSize, debouncedSearch, sort],
  );

  const readings = useFetch(
    readingsFetcher,
    Boolean(
      meterQuery.data?.id === meterId && meterQuery.data?.zoneId === zoneId,
    ),
  );

  const meter = meterQuery.data;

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
      header: "Reading",
      sortable: true,
    },
    {
      id: "consumption",
      accessor: "consumption" as const,
      header: "Consumption",
      render: (row: BillDay) => formatUnits(row.consumption),
      sortable: true,
    },
    {
      id: "notes",
      accessor: "notes" as const,
      header: "Notes",
      render: (row: BillDay) => row.notes ?? "—",
      sortable: true,
    },
  ];

  if (zone.loading || meterQuery.loading) {
    return <Skeleton count={5} height={90} />;
  }

  if (!meter) {
    return (
      <EmptyState
        title="Meter unavailable"
        description={
          zone.error || meterQuery.error || "Meter not found in your zone."
        }
        action={
          <Button onClick={() => navigate("/zone/meters")}>
            Back to meters
          </Button>
        }
      />
    );
  }

  return (
    <div className="zone-page">
      <PageHeader
        title={`Meter ${meter.id}`}
        subtitle="Meter information and consumption history"
        actions={
          <Button variant="secondary" onClick={() => navigate("/zone/meters")}>
            Back to meters
          </Button>
        }
      />

      <div className="stats-grid">
        <StatCard label="Last reading" value={formatUnits(meter.lastReading)} />

        <StatCard label="Tariff category" value={meter.tariffCategory} />

        <StatCard
          label="Installation date"
          value={formatDate(meter.installedDate)}
        />
      </div>

      <section className="zone-panel">
        <h2>Meter information</h2>

        <div className="zone-details-grid">
          <div>
            <span>Meter ID</span>
            <strong>{meter.id}</strong>
          </div>

          <div>
            <span>Owner</span>
            <strong>{meter.ownerName}</strong>
          </div>

          <div>
            <span>Address</span>
            <strong>{meter.address}</strong>
          </div>

          <div>
            <span>Status</span>
            <StatusBadge status={meter.status} />
          </div>

          <div>
            <span>Last synced</span>
            <strong>{formatDate(meter.lastSynced)}</strong>
          </div>
        </div>
      </section>

      <ZoneConsumptionChart zoneId={zoneId} meterId={meterId} />

      <section className="zone-panel">
        <h2>Recent readings</h2>

        <DataTable<BillDay>
          columns={columns}
          data={readings.data?.data ?? []}
          getRowId={(row) => row.id}
          loading={readings.loading}
          error={readings.error}
          page={page}
          pageSize={pageSize}
          totalItems={readings.data?.items ?? 0}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search reading notes..."
          sort={table.sortState}
          onSortChange={table.setSortState}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </section>
    </div>
  );
}
