import { useCallback, useState } from "react";

import { useNavigate, useSearchParams } from "react-router-dom";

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
import { useDebounce } from "../../../shared/hooks/useDebounce";

import { useZoneId } from "../hooks/useZoneId";

import { getZoneMeters } from "../services/zoneService";

import MeterTable from "../components/MeterTable";
import AddMeterModal from "../components/AddMeterModal";
import MeterStatusDialog from "../components/MeterStatusDialog";

import type { Meter } from "../types/zone";

import "../zone.css";

export default function MeterManagement() {
  const navigate = useNavigate();

  const zone = useZoneId();

  const zoneId = zone.zoneId;

  const [params, setParams] = useSearchParams();

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);

  const [pageSize, setPageSize] = useState(10);

  const [editMeter, setEditMeter] = useState<Meter | null>(null);

  const [statusMeter, setStatusMeter] = useState<Meter | null>(null);

  const addOpen = params.get("add") === "true";

  const debouncedSearch = useDebounce(search);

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
        },
        signal,
      ),
    [zoneId, page, pageSize, debouncedSearch, status],
  );

  const query = useFetch(fetcher, Boolean(zoneId));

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
    <div className="zone-page">
      <PageHeader
        title="Meter Management"
        subtitle="Manage meters assigned to your zone."
        actions={
          <Button icon={<Plus size={18} />} onClick={() => setAddOpen(true)}>
            Add meter
          </Button>
        }
      />

      <section className="zone-panel">
        <div className="zone-filters">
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
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          onView={(meter) =>
            navigate(`/zone/meters/${encodeURIComponent(meter.id)}`)
          }
          onEdit={setEditMeter}
          onStatusChange={setStatusMeter}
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
