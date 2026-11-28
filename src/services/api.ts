import API from "./http";

import type {
  ListQuery,
  PaginatedResponse,
  QueryParams,
} from "../shared/types/api";

export function buildListParams(
  query: ListQuery = {}
): QueryParams {
  const params: QueryParams = {
    ...query.filters,
    _page: query.page ?? 1,
    _per_page: query.pageSize ?? 10,
  };

  if (query.sort) {
    const prefix =
      query.sort.direction === "desc"
        ? "-"
        : "";

    params._sort =
      `${prefix}${query.sort.key}`;
  }

  const search = query.search?.trim();

  if (search && query.searchField) {
    params[
      `${query.searchField}:contains`
    ] = search;
  }

  return params;
}

export async function getList<T>(
  endpoint: string,
  query: ListQuery = {},
  signal?: AbortSignal
): Promise<PaginatedResponse<T>> {
  const response = await API.get<
    PaginatedResponse<T>
  >(endpoint, {
    params: buildListParams(query),
    signal,
  });

  return response.data;
}

export async function getById<T>(
  endpoint: string,
  id: string,
  signal?: AbortSignal
): Promise<T> {
  const response = await API.get<T>(
    `${endpoint}/${encodeURIComponent(id)}`,
    { signal }
  );

  return response.data;
}

export async function getCollection<T>(
  endpoint: string,
  params: QueryParams = {},
  signal?: AbortSignal
): Promise<T[]> {
  const response = await API.get<T[]>(
    endpoint,
    {
      params,
      signal,
    }
  );

  return response.data;
}