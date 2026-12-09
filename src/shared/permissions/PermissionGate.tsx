import type { ReactNode } from "react";

import type { PermissionKey } from "./permissions";

import { usePermissions } from "./usePermissions";

interface Props {
  permission: PermissionKey;

  children: ReactNode;

  fallback?: ReactNode;
}

export default function PermissionGate({
  permission,
  children,
  fallback = null,
}: Props) {
  const { can } = usePermissions();

  if (!can(permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
