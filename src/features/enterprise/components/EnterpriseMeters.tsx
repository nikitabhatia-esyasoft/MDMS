import { useCallback, useState } from "react";

import { Input, Select, Modal, StatusBadge } from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import type { Meter } from "../../../shared/types/models";
import { useTableQuery } from "../../../shared/hooks/useTableQuery";
import ExportCsvButton from "../../../shared/components/ExportCsvButton";

import {
  formatDate,
  formatUnits,
  formatCurrency,
} from "../../../shared/utils/format";

import MeterTable from "../../zone/components/MeterTable";

import AddMeterModal from "../../zone/components/AddMeterModal";

import MeterStatusDialog from "../../zone/components/MeterStatusDialog";

import {
  getEnterpriseMeters,
  getZoneOptions,
} from "../services/enterpriseService";

import "../../zone/zone.css";

interface Props {
  zoneId?: string;
  showZone?: boolean;
}

export default function EnterpriseMeters({ zoneId, showZone }: Props) {
  //const [page, setPage] = useState(1);

  //const [pageSize, setPageSize] = useState(10);

  //const [search, setSearch] = useState("");

  //const [status, setStatus] = useState("");

  const [selected, setSelected] = useState<Meter | null>(null);

  const [editMeter, setEditMeter] = useState<Meter | null>(null);

  const [statusMeter, setStatusMeter] = useState<Meter | null>(null);

  //const debouncedSearch = useDebounce(search);

  const table = useTableQuery("id", [
    "id",
    "ownerName",
    "zoneName",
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
  const zones = useFetch(getZoneOptions, !zoneId);

  const selectedZoneId = zoneId || table.getFilter("zoneId");

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getEnterpriseMeters(
        {
          page,
          pageSize,
          search: debouncedSearch,
          searchField: "id",
          filters: {
            zoneId: selectedZoneId || undefined,
            status: status || undefined,
          },
          sort: {
            key: sort.replace(/^-/, ""),
            direction: sort.startsWith("-") ? "desc" : "asc",
          },
        },
        signal,
      ),
    [selectedZoneId, page, pageSize, debouncedSearch, status, sort],
  );

  const query = useFetch(fetcher);

  function refreshMeters() {
    setPage(1);

    query.refresh();
  }

  return (
    <div className="table-workspace-content">
      <MeterTable
        filters={(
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

            {!zoneId && (
              <Select
                label="Zone"
                value={selectedZoneId}
                options={[
                  {
                    label: "All zones",
                    value: "",
                  },
                  ...(zones.data ?? []).map((zone) => ({
                    label: zone.name,
                    value: zone.id,
                  })),
                ]}
                onChange={(event) => table.setFilter("zoneId", event.target.value)}
              />
            )}
          </div>
        )}
        toolbarActions={(
          <ExportCsvButton
            resource="meters"
            query={{
              search: debouncedSearch,
              searchField: "id",
              filters: {
                zoneId: selectedZoneId || undefined,
                status: status || undefined,
              },
              sort: table.sortState,
            }}
            disabled={query.loading || search !== debouncedSearch}
          />
        )}
        data={query.data?.data ?? []}
        loading={query.loading}
        error={query.error}
        page={page}
        pageSize={pageSize}
        totalItems={query.data?.items ?? 0}
        showZone={showZone}
        onView={setSelected}
        onEdit={setEditMeter}
        onStatusChange={setStatusMeter}
        sort={table.sortState}
        onSortChange={table.setSortState}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        selectionScope={JSON.stringify([
          zoneId,
          page,
          pageSize,
          search,
          status,
          sort,
          table.getFilter("zoneId"),
        ])}
        onBulkDeactivated={() => {
          setPage(1);
          query.refresh();
        }}
      />

      <Modal
        open={Boolean(selected)}
        title={selected?.id ?? "Meter"}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="enterprise-detail">
            <StatusBadge status={selected.status} />

            <p>
              {selected.ownerName}
              {" · "}
              {selected.zoneName}
            </p>

            <p>{selected.address}</p>

            <p>Tariff category: {selected.tariffCategory}</p>

            <p>
              Tariff rate: {formatCurrency(selected.tariffRate)}
              {" / kWh"}
            </p>

            <p>Installed: {formatDate(selected.installedDate)}</p>

            <p>Last reading: {formatUnits(selected.lastReading)}</p>

            <p>Last synced: {formatDate(selected.lastSynced)}</p>
          </div>
        )}
      </Modal>

      {editMeter && (
        <AddMeterModal
          key={editMeter.id}
          open
          zoneId={editMeter.zoneId}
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
