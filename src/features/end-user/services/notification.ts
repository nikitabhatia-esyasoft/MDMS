import {
  getList,
} from "../../../services/api";

import type {
  Notification,
} from "../../../shared/types/models";

import type {
  ListQuery,
} from "../../../shared/types/api";

export function getUserNotifications(
  userId: string,
  unreadOnly = false,
  query: ListQuery = {},
  signal?: AbortSignal
) {
  return getList<Notification>(
    "/notifications",
    {
      ...query,

      sort: {
        key: "createdAt",
        direction: "desc",
      },

      filters: {
        ...query.filters,
        userId,
        read: unreadOnly
          ? false
          : undefined,
      },
    },
    signal
  );
}