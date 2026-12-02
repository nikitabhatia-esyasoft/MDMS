import phase2API from "./phase2Http";

import { buildListParams } from "./api";

import type {
  ListQuery,
  PaginatedResponse,
  QueryParams,
} from "../shared/types/api";

export async function getPhase2List<T>(
  endpoint: string,
  query: ListQuery = {},
  signal?: AbortSignal,
): Promise<PaginatedResponse<T>> {
  const response = await phase2API.get<PaginatedResponse<T>>(endpoint, {
    params: buildListParams(query),
    signal,
  });

  return response.data;
}

export async function getPhase2ById<T>(
  endpoint: string,
  id: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await phase2API.get<T>(
    `${endpoint}/${encodeURIComponent(id)}`,
    {
      signal,
    },
  );

  return response.data;
}

export async function getPhase2Collection<T>(
  endpoint: string,
  params: QueryParams = {},
  signal?: AbortSignal,
): Promise<T[]> {
  const response = await phase2API.get<T[]>(endpoint, {
    params,
    signal,
  });

  return response.data;
}
