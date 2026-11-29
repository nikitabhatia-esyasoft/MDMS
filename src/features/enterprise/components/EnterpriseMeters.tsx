import { useCallback, useState } from "react";
import { Input, Modal, StatusBadge } from "../../../shared/components";
import { useDebounce } from "../../../shared/hooks/useDebounce";
import { useFetch } from "../../../shared/hooks/useFetch";
import type { Meter } from "../../../shared/types/models";
import { formatDate, formatUnits } from "../../../shared/utils/format";
import MeterTable from "../../zone/components/MeterTable";
import { getEnterpriseMeters } from "../services/enterpriseService";

export default function EnterpriseMeters({ zoneId, showZone }: { zoneId?: string; showZone?: boolean }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Meter | null>(null);
  const debouncedSearch = useDebounce(search);
  const fetcher = useCallback((signal: AbortSignal) => getEnterpriseMeters({
    page, pageSize, search: debouncedSearch, searchField: "id", filters: { zoneId },
    sort: { key: "id", direction: "asc" },
  }, signal), [zoneId, page, pageSize, debouncedSearch]);
  const query = useFetch(fetcher);
  return <div className="enterprise-panel">
    <Input label="Search meters" placeholder="Enter meter ID" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} />
    <MeterTable data={query.data?.data ?? []} loading={query.loading} error={query.error}
      page={page} pageSize={pageSize} totalItems={query.data?.items ?? 0} showZone={showZone}
      onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} onView={setSelected} />
    <Modal open={Boolean(selected)} title={selected?.id ?? "Meter"} onClose={() => setSelected(null)}>
      {selected && <div className="enterprise-detail">
        <StatusBadge status={selected.status} />
        <p>{selected.ownerName} · {selected.zoneName}</p>
        <p>{selected.address}</p>
        <p>{selected.tariffCategory} · Installed {formatDate(selected.installedDate)}</p>
        <p>Last reading {formatUnits(selected.lastReading)} · Synced {formatDate(selected.lastSynced)}</p>
      </div>}
    </Modal>
  </div>;
}
