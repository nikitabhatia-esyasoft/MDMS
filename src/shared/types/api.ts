import type { SortState } from "./table";

export type QueryValue =
  | string
  | number
  | boolean
  | undefined;

export type QueryParams = Record<
  string,
  QueryValue
>;

export interface ListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  searchField?: string;
  sort?: SortState;
  filters?: QueryParams;
}

export interface PaginatedResponse<T> {
  first: number;
  prev: number | null;
  next: number | null;
  last: number;
  pages: number;
  items: number;
  data: T[];
}