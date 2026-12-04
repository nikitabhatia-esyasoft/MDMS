import type { ReactNode } from "react";

import { Link } from "react-router-dom";
import { useUiText } from "../i18n/useUiText";

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
  trend?: "positive" | "negative" | "neutral";
  linkTo?: string;
  linkLabel?: string;
}

function StatCard({
  label,
  value,
  hint,
  icon,
  trend = "neutral",
  linkTo,
  linkLabel = "View details",
}: StatCardProps) {
  const tr = useUiText();
  return (
    <article className="stat-card">
      <div className="stat-card-header">
        <span className="stat-card-label">{tr(label)}</span>

        {icon && <div className="stat-card-icon">{icon}</div>}
      </div>

      <div className="stat-card-value">{value}</div>

      {hint && <p className={`stat-card-hint trend-${trend}`}>{tr(hint)}</p>}

      {linkTo && (
        <Link to={linkTo} className="stat-card-link">
          {tr(linkLabel)}
        </Link>
      )}
    </article>
  );
}

export default StatCard;
