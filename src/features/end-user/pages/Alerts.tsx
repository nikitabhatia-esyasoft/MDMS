import { useCallback, useState } from "react";

import { Bell, Receipt, Clock, CircleCheck, Zap, Wrench } from "lucide-react";

import {
  PageHeader,
  Tabs,
  EmptyState,
  Skeleton,
  Button,
} from "../../../shared/components";

import { useAuth } from "../../auth/context/useAuth";

import { useFetch } from "../../../shared/hooks/useFetch";

import { formatDate } from "../../../shared/utils/format";

import { getConsumerNotifications } from "../services/consumerService";

import "../consumer.css";

type NotificationTab = "all" | "unread";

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
  const { session } = useAuth();

  const userId = session?.userId ?? "";

  const [activeTab, setActiveTab] = useState<NotificationTab>("all");

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getConsumerNotifications(userId, activeTab === "unread", signal),
    [userId, activeTab],
  );

  const { data, loading, error, refresh } = useFetch(fetcher, Boolean(userId));

  return (
    <div className="consumer-page">
      <PageHeader
        title="Notifications"
        subtitle="Stay informed about bills, payments and electricity services."
        actions={
          <Button variant="secondary" onClick={refresh}>
            Refresh
          </Button>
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
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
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
              action={<Button onClick={refresh}>Try again</Button>}
            />
          ) : !data?.length ? (
            <EmptyState
              icon={<Bell size={36} />}
              title={
                activeTab === "unread"
                  ? "You're all caught up"
                  : "No notifications"
              }
              description={
                activeTab === "unread"
                  ? "You have no unread notifications."
                  : "New account updates will appear here."
              }
            />
          ) : (
            data.map((notification) => {
              const Icon = getNotificationIcon(notification.type);

              return (
                <article
                  key={notification.id}
                  className={`notification-item ${
                    !notification.isRead ? "notification-unread" : ""
                  }`}
                >
                  <div className="notification-icon">
                    <Icon size={22} />
                  </div>

                  <div className="notification-content">
                    <h3>{notification.title}</h3>

                    <p>{notification.message}</p>

                    <time dateTime={notification.createdAt}>
                      {formatDate(notification.createdAt)}
                    </time>
                  </div>

                  {!notification.isRead && (
                    <span
                      className="notification-dot"
                      aria-label="Unread notification"
                    />
                  )}
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
