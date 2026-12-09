import { useCallback, useEffect } from "react";

import { useSearchParams } from "react-router-dom";

import {
  Bell,
  Receipt,
  Clock,
  CircleCheck,
  Zap,
  Wrench,
  CheckCheck,
} from "lucide-react";

import {
  PageHeader,
  Tabs,
  EmptyState,
  Skeleton,
  Button,
} from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import {
  useNotificationActions,
} from "../../../shared/hooks/useNotificationActions";

import {
  getNotifications,
  notificationsChanged,
} from "../../../shared/services/notificationService";

import { formatDateTime } from "../../../shared/utils/format";

import "../consumer.css";

type NotificationTab =
  | "all"
  | "unread"
  | "read";

function getNotificationIcon(type: string) {
  switch (type) {
    case "bill_generated":
      return Receipt;

    case "payment_due":
      return Clock;

    case "payment_received":
      return CircleCheck;

    case "high_consumption":
      return Zap;

    case "maintenance":
      return Wrench;

    default:
      return Bell;
  }
}

export default function Alerts() {
  const [params, setParams] =
    useSearchParams();

  const filter = params.get("filter");

  const activeTab: NotificationTab =
    filter === "unread"
      ? "unread"
      : filter === "read"
        ? "read"
        : "all";

  const requestedPage = Number(
    params.get("page") ?? "1",
  );

  const page =
    Number.isInteger(requestedPage) &&
    requestedPage >= 1 &&
    requestedPage <= 1000000
      ? requestedPage
      : 1;

  const pageSize = 10;

  const {
    busy,
    markRead,
    markAllRead,
  } = useNotificationActions();

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getNotifications(
        {
          page,
          pageSize,

          filters: {
            read:
              activeTab === "unread"
                ? false
                : activeTab === "read"
                  ? true
                  : undefined,
          },
        },
        signal,
      ),
    [activeTab, page],
  );

  const {
    data,
    loading,
    error,
    refresh,
  } = useFetch(fetcher);

  useEffect(() => {
    window.addEventListener(
      notificationsChanged,
      refresh,
    );

    return () => {
      window.removeEventListener(
        notificationsChanged,
        refresh,
      );
    };
  }, [refresh]);

  function changeTab(value: NotificationTab) {
    setParams(previous => {
      const next =
        new URLSearchParams(previous);

      if (value === "all") {
        next.delete("filter");
      } else {
        next.set("filter", value);
      }

      next.delete("page");

      return next;
    });
  }

  function changePage(value: number) {
    setParams(previous => {
      const next =
        new URLSearchParams(previous);

      if (value <= 1) {
        next.delete("page");
      } else {
        next.set("page", String(value));
      }

      return next;
    });
  }

  const notifications = data?.data ?? [];

  const totalPages = Math.max(
    1,
    data?.pages ?? 1,
  );

  return (
    <div className="consumer-page">
      <PageHeader
        title="Notifications"
        subtitle="Stay informed about bills, payments and electricity services."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={refresh}
              disabled={loading || busy}
            >
              Refresh
            </Button>

            <Button
              icon={<CheckCheck size={18} />}
              disabled={busy || loading}
              onClick={() => void markAllRead()}
            >
              Mark all as read
            </Button>
          </>
        }
      />

      <section className="consumer-panel">
        <Tabs<NotificationTab>
          items={[
            {
              label: "All",
              value: "all",
            },
            {
              label: "Unread",
              value: "unread",
            },
            {
              label: "Read",
              value: "read",
            },
          ]}
          activeTab={activeTab}
          onChange={changeTab}
          idPrefix="consumer-alerts"
        />

        <div
          className="notification-list"
          role="tabpanel"
          id={`consumer-alerts-panel-${activeTab}`}
          aria-labelledby={`consumer-alerts-tab-${activeTab}`}
        >
          {loading ? (
            <Skeleton count={4} height={90} />
          ) : error ? (
            <EmptyState
              title="Unable to load notifications"
              description={error}
              action={
                <Button onClick={refresh}>
                  Try again
                </Button>
              }
            />
          ) : !notifications.length ? (
            <EmptyState
              icon={<Bell size={36} />}
              title={
                activeTab === "unread"
                  ? "No unread notifications"
                  : "No notifications found"
              }
              description={
                page > 1
                  ? "Return to an earlier page to view more notifications."
                  : "No notifications match this filter."
              }
            />
          ) : (
            notifications.map(notification => {
              const Icon =
                getNotificationIcon(
                  notification.type,
                );

              return (
                <article
                  key={notification.id}
                  className={`notification-item ${
                    notification.read
                      ? ""
                      : "notification-unread"
                  }`}
                >
                  <div className="notification-icon">
                    <Icon size={22} />
                  </div>

                  <div className="notification-content">
                    <h3>
                      {notification.title}
                    </h3>

                    <p>
                      {notification.message}
                    </p>

                    <time
                      dateTime={notification.createdAt}
                    >
                      {formatDateTime(
                        notification.createdAt,
                      )}
                    </time>
                  </div>

                  {!notification.read && (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() =>
                        void markRead(
                          notification.id,
                        )
                      }
                    >
                      Mark as read
                    </Button>
                  )}
                </article>
              );
            })
          )}
        </div>

        {!loading && !error && data && (
          <div className="notification-pagination">
            <span>
              {data.items} notifications
            </span>

            <div>
              <Button
                size="sm"
                variant="secondary"
                disabled={page <= 1}
                onClick={() =>
                  changePage(
                    Math.min(
                      page - 1,
                      totalPages,
                    ),
                  )
                }
              >
                Previous
              </Button>

              <span>
                Page {page} of {totalPages}
              </span>

              <Button
                size="sm"
                variant="secondary"
                disabled={page >= totalPages}
                onClick={() =>
                  changePage(page + 1)
                }
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}