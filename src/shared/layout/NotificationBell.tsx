import { useCallback, useEffect } from "react";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { useDemoIdentity } from "../../features/auth/context/useDemoIdentity";
import { getUserNotifications } from "../../features/end-user/services/notification";
import { getEnterpriseAlerts } from "../../features/enterprise/services/enterpriseService";
import { getZoneAlerts } from "../../features/zone/services/zoneService";
import { useFetch } from "../hooks/useFetch";
import { alertsChanged } from "../services/alertService";
import type { Role } from "../types/role";

export default function NotificationBell({ role }: { role: Role }) {
  const { userId, zoneId } = useDemoIdentity(role);
  const fetchCount = useCallback(async (signal: AbortSignal) => {
    switch (role) {
      case "user":
        return (await getUserNotifications(userId, true, { pageSize: 1 }, signal)).items;
      case "zone":
        return zoneId ? (await getZoneAlerts(zoneId, { page: 1, pageSize: 1, status: "Open" }, signal)).items : 0;
      case "enterprise":
        return (await getEnterpriseAlerts({ pageSize: 1, filters: { status: "Open" } }, signal)).items;
    }
  }, [role, userId, zoneId]);
  const { data: count, refresh } = useFetch(fetchCount);
  useEffect(() => {
    if (role === "user") return;
    window.addEventListener(alertsChanged, refresh);
    return () => window.removeEventListener(alertsChanged, refresh);
  }, [role, refresh]);
  const label = role === "user" ? "unread notifications" : "open alerts";

  return (
    <Link to={`/${role}/alerts`} className="icon-button notification-button"
      aria-label={count === null ? (role === "user" ? "Notifications" : "Alerts") : `${count} ${label}`}>
      <Bell size={21} aria-hidden="true" />
      {count !== null && count > 0 && (
        <span className="notification-count" aria-hidden="true">{count > 99 ? "99+" : count}</span>
      )}
    </Link>
  );
}
