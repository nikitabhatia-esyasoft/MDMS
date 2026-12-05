import type { ReactNode } from "react";
import { useUiText } from "../../../shared/i18n/useUiText";

import { CircleCheck } from "lucide-react";

interface AuthSuccessProps {
  title: string;
  description: string;
  icon?: ReactNode;
  children?: ReactNode;
}

export default function AuthSuccess({
  title,
  description,
  icon,
  children,
}: AuthSuccessProps) {
  const tr = useUiText();
  return (
    <div className="auth-success" role="status">
      <div className="auth-success-icon">
        {icon ?? <CircleCheck size={38} />}
      </div>

      <h2>{tr(title)}</h2>

      <p>{tr(description)}</p>

      <div className="auth-success-actions">{children}</div>
    </div>
  );
}
