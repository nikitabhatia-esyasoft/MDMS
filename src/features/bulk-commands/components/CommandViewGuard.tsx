import type {
  ReactNode,
} from "react";

import {
  usePermissions,
} from "../../../shared/permissions/usePermissions";

import {
  PERMISSIONS,
} from "../../../shared/permissions/permissions";

interface Props {
  children: ReactNode;
}

export default function CommandViewGuard({
  children,
}: Props) {
  const {
    can,
    loading,
    error,
  } = usePermissions();

  if (loading) {
    return (
      <div className="bc-state">
        Loading permissions...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bc-error" role="alert">
        Unable to load command permissions.
      </div>
    );
  }

  if (!can(PERMISSIONS.BULK_COMMANDS_VIEW)) {
    return (
      <div className="bc-error" role="alert">
        You do not have permission to view
        bulk command history.
      </div>
    );
  }

  return <>{children}</>;
}
