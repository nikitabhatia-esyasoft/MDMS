import type { ReactNode } from "react";
import { useUiText } from "../i18n/useUiText";

interface UtilityPageProps {
  code?: string;
  title: string;
  description: string;
  icon: ReactNode;
  actions?: ReactNode;
}

export default function UtilityPage({
  code,
  title,
  description,
  icon,
  actions,
}: UtilityPageProps) {
  const tr = useUiText();
  return (
    <main className="utility-page">
      <div className="utility-content">

        <div className="utility-icon">
          {icon}
        </div>

        {code && (
          <div className="utility-code">
            {code}
          </div>
        )}

        <h1>{tr(title)}</h1>

        <p>{tr(description)}</p>

        {actions && (
          <div className="utility-actions">
            {actions}
          </div>
        )}

        <div className="utility-footer">
          MDMS · Meter Data Management System
        </div>

      </div>
    </main>
  );
}