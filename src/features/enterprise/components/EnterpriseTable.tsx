import { useCallback, useState } from "react";
import { DataTable } from "../../../shared/components";
import { useDebounce } from "../../../shared/hooks/useDebounce";
import { useFetch } from "../../../shared/hooks/useFetch";
import type { ListQuery, PaginatedResponse } from "../../../shared/types/api";
import type { Column, RowAction, SortState } from "../../../shared/types/table";

interface Props<T extends { id: string }> {
  load: (query: ListQuery, signal: AbortSignal) => Promise<PaginatedResponse<T>>;
  columns: Column<T>[];
  actions?: RowAction<T>[];
  searchField?: keyof T & string;
}

export default function EnterpriseTable<T extends { id: string }>({
  load, columns, actions, searchField,
}: Props<T>) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortState>();
  const debouncedSearch = useDebounce(search);
  const fetcher = useCallback(
    (signal: AbortSignal) => load({ page, pageSize, search: debouncedSearch, searchField, sort }, signal),
    [load, page, pageSize, debouncedSearch, searchField, sort],
  );
  const query = useFetch(fetcher);

  return <DataTable
    data={query.data?.data ?? []} columns={columns} getRowId={row => row.id}
    loading={query.loading} error={query.error} actions={actions}
    page={page} pageSize={pageSize} totalItems={query.data?.items ?? 0}
    onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }}
    search={search} onSearchChange={searchField ? value => { setSearch(value); setPage(1); } : undefined}
    sort={sort} onSortChange={value => { setSort(value); setPage(1); }}
  />;
}
