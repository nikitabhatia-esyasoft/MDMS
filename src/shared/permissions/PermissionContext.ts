import { createContext } from "react";

import type { PermissionKey } from "./permissions";

export interface PermissionContextValue {
  loading: boolean;

  error: string | null;

  can: (permission: PermissionKey) => boolean;

  refresh: () => Promise<void>;
}

export const PermissionContext = createContext<
  PermissionContextValue | undefined
>(undefined);
