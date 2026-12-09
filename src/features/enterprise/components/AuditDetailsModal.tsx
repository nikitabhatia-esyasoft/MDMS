import Modal from "../../../shared/components/Modal";

import { StatusBadge } from "../../../shared/components";

import type { AuditLog } from "../../../shared/types/models";

import "../styles/audit.css";

interface Props {
  audit: AuditLog | null;
  onClose: () => void;
}

function formatSnapshot(value: string | null) {
  if (!value) {
    return "No values recorded.";
  }

  try {
    return JSON.stringify(JSON.parse(value), null, 2);
  } catch {
    return value;
  }
}

export default function AuditDetailsModal({ audit, onClose }: Props) {
  if (!audit) {
    return null;
  }

  const fields = [
    {
      label: "Audit ID",
      value: audit.id,
    },
    {
      label: "Actor",
      value: audit.userName,
    },
    {
      label: "Actor ID",
      value: audit.userId ?? "Not applicable",
    },
    {
      label: "Action",
      value: audit.action,
    },
    {
      label: "Resource type",
      value: audit.resource,
    },
    {
      label: "Resource ID",
      value: audit.resourceId,
    },
    {
      label: "Zone ID",
      value: audit.zoneId ?? "Not applicable",
    },
    {
      label: "Timestamp (UTC)",
      value: new Date(audit.timestamp).toLocaleString("en-IN", {
        timeZone: "UTC",
      }),
    },
  ];

  return (
    <Modal
      open={true}
      onClose={onClose}
      title="Audit entry details"
      description="Review the recorded operation and its changes."
      size="lg"
    >
      <div className="audit-detail-content">
        <div className="audit-detail-status">
          <span>Operation result</span>

          <StatusBadge status={audit.status} />
        </div>

        <div className="audit-detail-grid">
          {fields.map((field) => (
            <div className="audit-detail-field" key={field.label}>
              <span>{field.label}</span>

              <strong>{field.value || "Not recorded"}</strong>
            </div>
          ))}
        </div>

        <section className="audit-description">
          <h3>Description</h3>

          <p>{audit.description || "No description recorded."}</p>
        </section>

        <div className="audit-snapshot-grid">
          <section>
            <h3>Previous values</h3>

            <pre className="audit-snapshot audit-before">
              {formatSnapshot(audit.oldValues)}
            </pre>
          </section>

          <section>
            <h3>New values</h3>

            <pre className="audit-snapshot audit-after">
              {formatSnapshot(audit.newValues)}
            </pre>
          </section>
        </div>
      </div>
    </Modal>
  );
}
