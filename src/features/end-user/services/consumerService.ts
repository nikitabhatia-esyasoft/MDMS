import API from "../../../services/http";

import type {
  Consumer,
  ConsumerMeter,
  ConsumerZone,
  Bill,
  BillDay,
  BillStatus,
  ConsumerNotification,
  PaginatedResponse,
} from "../types/consumer";

export async function getMeterReadings(
  meterId: string,
  from: string,
  to: string,
  page: number,
  pageSize: number,
  signal?: AbortSignal,
) {
  const response = await API.get<PaginatedResponse<BillDay>>("/billDays", {
    params: {
      meterId,
      "date:gte": from,
      "date:lte": to,
      _page: page,
      _per_page: pageSize,
      _sort: "-date",
    },
    signal,
  });

  return response.data;
}

export interface BillQuery {
  page: number;
  pageSize: number;
  status?: BillStatus | "unpaid";
  search?: string;
  sort?: string;
}

export async function getConsumer(userId: string, signal?: AbortSignal) {
  const response = await API.get<Consumer>(
    `/users/${encodeURIComponent(userId)}`,
    { signal },
  );

  return response.data;
}

export async function getConsumerMeters(userId: string, signal?: AbortSignal) {
  const response = await API.get<ConsumerMeter[]>("/meters", {
    params: {
      ownerId: userId,
    },
    signal,
  });

  return response.data;
}

export async function getConsumerZone(zoneId: string, signal?: AbortSignal) {
  const response = await API.get<ConsumerZone>(
    `/zones/${encodeURIComponent(zoneId)}`,
    { signal },
  );

  return response.data;
}

export async function getConsumerBills(
  userId: string,
  query: BillQuery,
  signal?: AbortSignal,
) {
  const response = await API.get<PaginatedResponse<Bill>>("/bills", {
    params: {
      userId,
      _page: query.page,
      _per_page: query.pageSize,
      _sort: query.sort ?? "-month",

      ...(query.status === "unpaid"
        ? { "status:ne": "Paid" }
        : query.status
          ? { status: query.status }
          : {}),

      ...(query.search && {
        "month:contains": query.search,
      }),
    },

    signal,
  });

  return response.data;
}

export async function getConsumerBillSummary(
  userId: string,
  signal?: AbortSignal,
) {
  const response = await API.get<Bill[]>("/bills", {
    params: {
      userId,
      _sort: "-month",
    },
    signal,
  });

  return response.data;
}

export async function getBillById(
  userId: string,
  billId: string,
  signal?: AbortSignal,
) {
  const response = await API.get<Bill[]>("/bills", {
    params: {
      id: billId,
      userId,
    },
    signal,
  });

  return response.data[0] ?? null;
}

export async function getBillDays(
  billId: string,
  page: number,
  pageSize: number,
  signal?: AbortSignal,
) {
  const response = await API.get<PaginatedResponse<BillDay>>("/billDays", {
    params: {
      billId,
      _page: page,
      _per_page: pageSize,
      _sort: "date",
    },
    signal,
  });

  return response.data;
}

export async function getConsumerNotifications(
  userId: string,
  unreadOnly: boolean,
  signal?: AbortSignal,
) {
  const response = await API.get<ConsumerNotification[]>("/notifications", {
    params: {
      userId,
      _sort: "-createdAt",

      ...(unreadOnly && {
        isRead: false,
      }),
    },
    signal,
  });

  return response.data;
}
