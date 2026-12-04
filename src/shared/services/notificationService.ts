import API from "../../services/http";

import { getList } from "../../services/api";

import type { Notification } from "../types/models";

import type { ListQuery } from "../types/api";

export const notificationsChanged =
  "mdms:notifications-changed";

export function getNotifications(
  query: ListQuery = {},
  signal?: AbortSignal,
) {
  return getList<Notification>(
    "/notifications",
    {
      ...query,

      sort: query.sort ?? {
        key: "createdAt",
        direction: "desc",
      },
    },
    signal,
  );
}

export async function getUnreadCount(
  signal?: AbortSignal,
) {
  const response = await API.get<{
    unreadCount: number;
  }>("/notifications/unread-count", {
    signal,
  });

  return response.data.unreadCount;
}

export async function getNotificationOverview(
  signal?: AbortSignal,
) {
  const [unreadCount, latest] =
    await Promise.all([
      getUnreadCount(signal),

      getNotifications(
        {
          page: 1,
          pageSize: 5,
        },
        signal,
      ),
    ]);

  return {
    unreadCount,
    notifications: latest.data,
  };
}

export async function markNotificationAsRead(
  id: string,
) {
  await API.patch(
    `/notifications/${encodeURIComponent(id)}/read`,
  );

  window.dispatchEvent(
    new Event(notificationsChanged),
  );
}

export async function markAllNotificationsAsRead() {
  const response = await API.post<{
    updated: number;
  }>("/notifications/read-all");

  window.dispatchEvent(
    new Event(notificationsChanged),
  );

  return response.data.updated;
}