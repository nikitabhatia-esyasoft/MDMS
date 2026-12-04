import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Bell,
  Check,
  CheckCheck,
} from "lucide-react";

import { useUiText } from "../i18n/useUiText";

import { Link } from "react-router-dom";

import { Button } from "../components";

import { useFetch } from "../hooks/useFetch";

import {
  useNotificationActions,
} from "../hooks/useNotificationActions";

import {
  getNotificationOverview,
  notificationsChanged,
} from "../services/notificationService";

import { formatDate } from "../utils/format";

import type { Role } from "../types/role";

export default function NotificationBell({
  role,
}: {
  role: Role;
}) {
  const [open, setOpen] = useState(false);
  const tr = useUiText();
  const containerRef =
    useRef<HTMLDivElement>(null);

  const {
    data,
    loading,
    error,
    refresh,
  } = useFetch(getNotificationOverview);

  const {
    busy,
    markRead,
    markAllRead,
  } = useNotificationActions();

  const count = data?.unreadCount;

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

  useEffect(() => {
    function handleOutsideClick(
      event: MouseEvent,
    ) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(
          event.target,
        )
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick,
    );

    document.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick,
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, []);

  function toggleDropdown() {
    if (!open) {
      refresh();
    }

    setOpen(previous => !previous);
  }

  return (
    <div
      className="notification-container"
      ref={containerRef}
    >
      <button
        type="button"
        className="icon-button notification-button"
        aria-label={
          count === undefined
            ? "Notifications"
            : `${count} unread notifications`
        }
        aria-expanded={open}
        onClick={toggleDropdown}
      >
        <Bell size={21} aria-hidden="true" />

        {count !== undefined && count > 0 && (
          <span
            className="notification-count"
            aria-hidden="true"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      {open && (
        <section
          className="notification-dropdown"
          aria-label="Recent notifications"
        >
          <div className="notification-dropdown-header">
            <div>
              <h3>{tr("Notifications")}</h3>

              <small>
                {count === undefined
                  ? "Recent account updates"
                  : `${count} unread`}
              </small>
            </div>

            <Button
              size="sm"
              variant="ghost"
              icon={<CheckCheck size={16} />}
              disabled={
                busy ||
                loading ||
                !count
              }
              onClick={() => void markAllRead()}
            >
             {tr("Mark all as read")}
            </Button>
          </div>

          <div
            className="notification-dropdown-list"
            aria-live="polite"
          >
            {loading ? (
              <p className="notification-dropdown-message">
                Loading notifications...
              </p>
            ) : error ? (
              <div className="notification-dropdown-message">
                <p>{error}</p>

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={refresh}
                >
                  Retry
                </Button>
              </div>
            ) : !data?.notifications.length ? (
              <p className="notification-dropdown-message">
                {tr("No notifications")}
              </p>
            ) : (
              data.notifications.map(notification => (
                <article
                  key={notification.id}
                  className={`notification-dropdown-item ${
                    notification.read
                      ? ""
                      : "notification-dropdown-unread"
                  }`}
                >
                  <div className="notification-dropdown-content">
                    <strong>
                      {notification.title}
                    </strong>

                    <p>{notification.message}</p>

                    <time
                      dateTime={notification.createdAt}
                    >
                      {formatDate(
                        notification.createdAt,
                      )}
                    </time>
                  </div>

                  {!notification.read && (
                    <button
                      type="button"
                      className="icon-button"
                      title="Mark as read"
                      aria-label={`Mark ${notification.title} as read`}
                      disabled={busy}
                      onClick={() =>
                        void markRead(
                          notification.id,
                        )
                      }
                    >
                      <Check size={18} />
                    </button>
                  )}
                </article>
              ))
            )}
          </div>

          <Link
            className="notification-dropdown-footer"
            to={`/${role}/alerts`}
            onClick={() => setOpen(false)}
          >
            {role === "user"
              ? tr("View all notifications")
              : tr("View operational alerts")}
          </Link>
        </section>
      )}
    </div>
  );
}