import { useCallback, useState } from "react";
import CsvImportButton from "../components/CsvImportButton";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTableQuery } from "../../../shared/hooks/useTableQuery";
import ExportCsvButton from "../../../shared/components/ExportCsvButton";
import { Plus } from "lucide-react";

import {
  PageHeader,
  Button,
  Input,
  Select,
  EmptyState,
  Skeleton,
} from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import { useZoneId } from "../hooks/useZoneId";

import { getZoneMeters } from "../services/zoneService";

import MeterTable from "../components/MeterTable";
import AddMeterModal from "../components/AddMeterModal";
import MeterStatusDialog from "../components/MeterStatusDialog";

import type { Meter } from "../types/zone";

import PermissionGate from "../../../shared/permissions/PermissionGate";

import { PERMISSIONS } from "../../../shared/permissions/permissions";

import { usePermissions } from "../../../shared/permissions/usePermissions";

import "../zone.css";

export default function MeterManagement() {
  const navigate = useNavigate();

  const zone = useZoneId();

  const zoneId = zone.zoneId;

  const [params, setParams] = useSearchParams();

  // const [search, setSearch] = useState("");

  // const [status, setStatus] = useState("");

  // const [page, setPage] = useState(1);

  // const [pageSize, setPageSize] = useState(10);

  const [editMeter, setEditMeter] = useState<Meter | null>(null);

  const [statusMeter, setStatusMeter] = useState<Meter | null>(null);

  const addOpen = params.get("add") === "true";

  // const debouncedSearch = useDebounce(search);

  const table = useTableQuery("id", [
    "id",
    "ownerName",
    "status",
    "lastReading",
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

  const status = table.getFilter("status");

  const setStatus = (value: string) => table.setFilter("status", value);

  function setAddOpen(open: boolean) {
    const next = new URLSearchParams(params);

    if (open) {
      next.set("add", "true");
    } else {
      next.delete("add");
    }

    setParams(next);
  }

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getZoneMeters(
        zoneId,
        {
          page,
          pageSize,
          search: debouncedSearch,
          status,
          sort,
        },
        signal,
      ),
    [zoneId, page, pageSize, debouncedSearch, status, sort],
  );

  const query = useFetch(fetcher, Boolean(zoneId));
  const { can } = usePermissions();

  function refreshMeters() {
    setPage(1);

    query.refresh();
  }

  if (zone.loading) {
    return <Skeleton count={4} height={80} />;
  }

  if (!zoneId) {
    return <EmptyState title="Zone unavailable" description={zone.error} />;
  }

  return (
    <div className="zone-page table-workspace">
      <PageHeader
        title="Meter Management"
        subtitle="Manage meters assigned to your zone."
        actions={
          <>
            <PermissionGate permission={PERMISSIONS.METERS_EXPORT}>
              <ExportCsvButton
                resource="meters"
                query={{
                  search: debouncedSearch,
                  searchField: "id",
                  filters: {
                    zoneId,
                    status: status || undefined,
                  },
                  sort: table.sortState,
                }}
                disabled={query.loading || search !== debouncedSearch}
              />
            </PermissionGate>

            {can(PERMISSIONS.IMPORTS_MANAGE) &&
              can(PERMISSIONS.METERS_CREATE) && (
                <>
                  <CsvImportButton kind="meters" onImported={query.refresh} />
                </>
              )}

            <PermissionGate permission={PERMISSIONS.METERS_CREATE}>
              <Button
                icon={<Plus size={18} />}
                onClick={() => setAddOpen(true)}
              >
                Add meter
              </Button>
            </PermissionGate>
          </>
        }
      />

      <section className="table-workspace-content">
        <MeterTable
          filters={
            <div className="meter-table-fields">
              <Input
                label="Search meters"
                placeholder="Enter meter ID"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <Select
                label="Status"
                value={status}
                options={[
                  {
                    label: "All statuses",
                    value: "",
                  },
                  {
                    label: "Active",
                    value: "Active",
                  },
                  {
                    label: "Deactivated",
                    value: "Deactivated",
                  },
                ]}
                onChange={(event) => setStatus(event.target.value)}
              />
            </div>
          }
          data={query.data?.data ?? []}
          loading={query.loading}
          error={query.error}
          page={page}
          pageSize={pageSize}
          totalItems={query.data?.items ?? 0}
          onView={(meter) =>
            navigate(`/zone/meters/${encodeURIComponent(meter.id)}`)
          }
          onEdit={setEditMeter}
          onStatusChange={setStatusMeter}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          sort={table.sortState}
          onSortChange={table.setSortState}
          selectionScope={JSON.stringify([
            zoneId,
            page,
            pageSize,
            search,
            status,
            sort,
          ])}
          onBulkDeactivated={() => {
            setPage(1);
            query.refresh();
          }}
        />
      </section>

      {addOpen && (
        <AddMeterModal
          open
          zoneId={zoneId}
          onClose={() => setAddOpen(false)}
          onSaved={refreshMeters}
        />
      )}

      {editMeter && (
        <AddMeterModal
          key={editMeter.id}
          open
          zoneId={zoneId}
          meter={editMeter}
          onClose={() => setEditMeter(null)}
          onSaved={refreshMeters}
        />
      )}

      <MeterStatusDialog
        meter={statusMeter}
        onClose={() => setStatusMeter(null)}
        onSaved={refreshMeters}
      />
    </div>
  );
}
