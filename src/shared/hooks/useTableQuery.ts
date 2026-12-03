import { useSearchParams } from "react-router-dom";

import { useDebounce } from "./useDebounce";

import type { SortState } from "../types/table";

type UrlValues = Record<
  string,
  string | number | undefined
>;

export function useTableQuery(
  defaultSort = "id",
  allowedSortKeys: readonly string[] = ["id"],
) {
  const [params, setParams] = useSearchParams();

  const rawPage = Number(params.get("page") ?? 1);

  const page =
    Number.isInteger(rawPage) &&
    rawPage >= 1 &&
    rawPage <= 1000000
      ? rawPage
      : 1;

  const rawSize = Number(
    params.get("pageSize") ?? 10,
  );

  const pageSize = [5, 10, 20, 50].includes(rawSize)
    ? rawSize
    : 10;

  const search = params.get("search") ?? "";

  const debouncedSearch = useDebounce(search);

  const requestedSort =
    params.get("sort") ?? defaultSort;

  const sort = allowedSortKeys.includes(
    requestedSort.replace(/^-/, ""),
  )
    ? requestedSort
    : defaultSort;

  const sortState: SortState = {
    key: sort.replace(/^-/, ""),
    direction: sort.startsWith("-")
      ? "desc"
      : "asc",
  };

  function update(
    values: UrlValues,
    resetPage = true,
    replace = false,
  ) {
    setParams(
      previous => {
        const next = new URLSearchParams(previous);

        for (const [key, value] of Object.entries(values)) {
          if (value === undefined || value === "") {
            next.delete(key);
          } else {
            next.set(key, String(value));
          }
        }

        if (resetPage) {
          next.delete("page");
        }

        return next;
      },
      {
        replace,
        preventScrollReset: true,
      },
    );
  }

  function setPage(value: number) {
    update({ page: value }, false);
  }

  function setPageSize(value: number) {
    update({ pageSize: value });
  }

  function setSearch(value: string) {
    update({ search: value }, true, true);
  }

  function setSort(value: string) {
    update({ sort: value });
  }

  function setSortState(value: SortState) {
    setSort(
      value.direction === "desc"
        ? `-${value.key}`
        : value.key,
    );
  }

  function getFilter(key: string) {
    return params.get(key) ?? "";
  }

  function setFilter(key: string, value: string) {
    update({ [key]: value });
  }

  return {
    page,
    pageSize,
    search,
    debouncedSearch,
    sort,
    sortState,
    setPage,
    setPageSize,
    setSearch,
    setSort,
    setSortState,
    getFilter,
    setFilter,
    update,
  };
}