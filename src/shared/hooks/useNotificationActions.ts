import { useRef, useState } from "react";

import { useToast } from "../toast/useToast";

import { getApiError } from "../../services/apiError";

import {
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../services/notificationService";

export function useNotificationActions() {
  const { showToast } = useToast();

  const [busy, setBusy] = useState(false);

  const pending = useRef(false);

  async function markRead(id: string) {
    if (pending.current) return;

    pending.current = true;
    setBusy(true);

    try {
      await markNotificationAsRead(id);
    } catch (error) {
      showToast(
        getApiError(
          error,
          "Unable to mark notification as read.",
        ),
        "error",
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  async function markAllRead() {
    if (pending.current) return;

    pending.current = true;
    setBusy(true);

    try {
      const updated =
        await markAllNotificationsAsRead();

      showToast(
        updated > 0
          ? `${updated} notifications marked as read.`
          : "No unread notifications.",
        "success",
      );
    } catch (error) {
      showToast(
        getApiError(
          error,
          "Unable to mark notifications as read.",
        ),
        "error",
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return {
    busy,
    markRead,
    markAllRead,
  };
}