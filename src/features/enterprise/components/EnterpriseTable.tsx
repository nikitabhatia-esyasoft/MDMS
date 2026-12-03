import { useCallback } from "react";

import {
  DataTable,
  Select,
} from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import { useTableQuery } from "../../../shared/hooks/useTableQuery";

import type {
  ListQuery,
  PaginatedResponse,
} from "../../../shared/types/api";

import type {
  Column,
  RowAction,
} from "../../../shared/types/table";

interface Props<T extends { id: string }> {
  load: (
    query: ListQuery,
    signal: AbortSignal,
  ) => Promise<PaginatedResponse<T>>;

  columns: Column<T>[];

  actions?: RowAction<T>[];

  searchField?: keyof T & string;

  defaultSort?: string;

  statusOptions?: string[];
}

export default function EnterpriseTable<
  T extends { id: string }
>({
  load,
  columns,
  actions,
  searchField,
  defaultSort = "id",
  statusOptions,
}: Props<T>) {
  const allowedSortKeys = [
    "id",
    defaultSort.replace(/^-/, ""),
    ...columns
      .filter(column => column.sortable)
      .map(column =>
        column.sortKey ??
        String(column.accessor ?? column.id),
      ),
  ];

  const table = useTableQuery(
    defaultSort,
    allowedSortKeys,
  );

  const {
    page,
    pageSize,
    search,
    debouncedSearch,
    sort,
    sortState,
    setPage,
    setPageSize,
    setSearch,
    setSortState,
  } = table;

  const status = statusOptions
    ? table.getFilter("status")
    : "";

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      load(
        {
          page,
          pageSize,
          search: debouncedSearch,
          searchField,
          sort: {
            key: sort.replace(/^-/, ""),
            direction: sort.startsWith("-")
              ? "desc"
              : "asc",
          },
          filters: {
            status: status || undefined,
          },
        },
        signal,
      ),
    [
      load,
      page,
      pageSize,
      debouncedSearch,
      searchField,
      sort,
      status,
    ],
  );

  const query = useFetch(fetcher);

  return (
    <>
      {statusOptions && (
        <div className="enterprise-filters">
          <Select
            label="Status"
            value={status}
            options={[
              {
                label: "All statuses",
                value: "",
              },
              ...statusOptions.map(value => ({
                label: value,
                value,
              })),
            ]}
            onChange={event =>
              table.setFilter(
                "status",
                event.target.value,
              )
            }
          />
        </div>
      )}

      <DataTable
        data={query.data?.data ?? []}
        columns={columns}
        getRowId={row => row.id}
        loading={query.loading}
        error={query.error}
        actions={actions}
        page={page}
        pageSize={pageSize}
        totalItems={query.data?.items ?? 0}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        search={search}
        onSearchChange={
          searchField ? setSearch : undefined
        }
        sort={sortState}
        onSortChange={setSortState}
      />
    </>
  );
}