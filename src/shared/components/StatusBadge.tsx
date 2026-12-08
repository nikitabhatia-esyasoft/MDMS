import { useUiText } from "../i18n/useUiText";

export type Status =
  | "Active"
  | "Inactive"
  | "Deactivated"
  | "Open"
  | "High"
  | "Medium"
  | "Low"
  | "Pending"
  | "Paid"
  | "Overdue"
  | "Critical"
  | "Warning"
  | "Info"
  | "Success"
  | "Failed"
  | "Created"
  | "Authorized"
  | "Captured"
  | "Refunded"
  | "Resolved"
  | "Unread"
  | "Read"
  | "Acknowledged";

type StatusVariant = "success" | "warning" | "danger" | "info" | "neutral";

const statusVariants: Record<Status, StatusVariant> = {
  Active: "success",
  Inactive: "neutral",
  Deactivated: "neutral",
  Open: "warning",
  High: "danger",
  Medium: "warning",
  Low: "info",
  Pending: "warning",
  Paid: "success",
  Overdue: "danger",
  Critical: "danger",
  Warning: "warning",
  Info: "info",
  Success: "success",
  Failed: "danger",
  Created: "neutral",
  Authorized: "info",
  Captured: "success",
  Refunded: "neutral",
  Resolved: "success",
  Unread: "info",
  Read: "neutral",
  Acknowledged: "info",
};

interface StatusBadgeProps {
  status: Status;
}

function StatusBadge({
  status,
}: StatusBadgeProps) {
  const tr = useUiText();

  const variant = statusVariants[status];

  return (
    <span
      className={`status-badge status-${variant}`}
    >
      <span className="status-dot" />

      {tr(status)}
    </span>
  );
}

export default StatusBadge;
