import {
  getList,
  getById,
} from "../../../services/api";

import type {
  Bill,
  BillDay,
} from "../../../shared/types/models";

import type {
  ListQuery,
} from "../../../shared/types/api";

export function getUserBills(
  userId: string,
  query: ListQuery = {},
  signal?: AbortSignal
) {
  return getList<Bill>(
    "/bills",
    {
      ...query,

      sort: query.sort ?? {
        key: "month",
        direction: "desc",
      },

      filters: {
        ...query.filters,
        userId,
      },
    },
    signal
  );
}

export function getBillDetails(
  billId: string,
  signal?: AbortSignal
) {
  return getById<Bill>(
    "/bills",
    billId,
    signal
  );
}

export function getBillDailyReadings(
  billId: string,
  query: ListQuery = {},
  signal?: AbortSignal
) {
  return getList<BillDay>(
    "/billDays",
    {
      ...query,

      sort: query.sort ?? {
        key: "date",
        direction: "asc",
      },

      filters: {
        ...query.filters,
        billId,
      },
    },
    signal
  );
}