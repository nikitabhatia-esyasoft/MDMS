import type { ReactNode } from "react";

import { useUiText } from "../i18n/useUiText";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

function PageHeader({
  title,
  subtitle,
  actions,
}: PageHeaderProps) {
  const tr = useUiText();

  return (
    <div className="page-header">
      <div className="page-header-content">
        <h1>{tr(title)}</h1>

        {subtitle && (
          <p>{tr(subtitle)}</p>
        )}
      </div>

      {actions && (
        <div className="page-header-actions">
          {actions}
        </div>
      )}
    </div>
  );
}

export default PageHeader;