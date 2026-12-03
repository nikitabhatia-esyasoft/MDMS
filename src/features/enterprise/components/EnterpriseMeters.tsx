import { useCallback, useState } from "react";

import { Input, Select, Modal, StatusBadge } from "../../../shared/components";

import { useDebounce } from "../../../shared/hooks/useDebounce";

import { useFetch } from "../../../shared/hooks/useFetch";

import type { Meter } from "../../../shared/types/models";

import {
  formatDate,
  formatUnits,
  formatCurrency,
} from "../../../shared/utils/format";

import MeterTable from "../../zone/components/MeterTable";

import AddMeterModal from "../../zone/components/AddMeterModal";

import MeterStatusDialog from "../../zone/components/MeterStatusDialog";

import { getEnterpriseMeters } from "../services/enterpriseService";

import "../../zone/zone.css";

interface Props {
  zoneId?: string;
  showZone?: boolean;
}

export default function EnterpriseMeters({ zoneId, showZone }: Props) {
  const [page, setPage] = useState(1);

  const [pageSize, setPageSize] = useState(10);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");

  const [selected, setSelected] = useState<Meter | null>(null);

  const [editMeter, setEditMeter] = useState<Meter | null>(null);

  const [statusMeter, setStatusMeter] = useState<Meter | null>(null);

  const debouncedSearch = useDebounce(search);

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getEnterpriseMeters(
        {
          page,
          pageSize,
          search: debouncedSearch,
          searchField: "id",
          filters: {
            zoneId,
            status: status || undefined,
          },
          sort: {
            key: "id",
            direction: "asc",
          },
        },
        signal,
      ),
    [zoneId, page, pageSize, debouncedSearch, status],
  );

  const query = useFetch(fetcher);

  function refreshMeters() {
    setPage(1);

    query.refresh();
  }

  return (
    <div className="enterprise-panel">
      <div className="enterprise-filters">
        <Input
          label="Search meters"
          placeholder="Enter meter ID"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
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
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        />
      </div>

      <MeterTable
        data={query.data?.data ?? []}
        loading={query.loading}
        error={query.error}
        page={page}
        pageSize={pageSize}
        totalItems={query.data?.items ?? 0}
        showZone={showZone}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        onView={setSelected}
        onEdit={setEditMeter}
        onStatusChange={setStatusMeter}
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
