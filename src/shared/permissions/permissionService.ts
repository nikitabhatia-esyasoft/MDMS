import API from "../../services/http";

import type {
  EditableRole,
  PermissionChange,
  PermissionKey,
  PermissionMatrixRow,
  PermissionUpdateResult,
} from "./permissions";

import { PERMISSIONS_CHANGED } from "./permissions";

export async function getMyPermissions(
  signal?: AbortSignal,
): Promise<PermissionKey[]> {
  const response = await API.get<{
    permissions: PermissionKey[];
  }>("/permissions/me", { signal });

  return response.data.permissions;
}

export async function getPermissionMatrix(
  signal?: AbortSignal,
): Promise<PermissionMatrixRow[]> {
  const response = await API.get<PermissionMatrixRow[]>("/permissions/matrix", {
    signal,
  });

  return response.data;
}

export async function updatePermissionMatrix(
  role: EditableRole,
  changes: PermissionChange[],
): Promise<PermissionUpdateResult> {
  const response = await API.put<PermissionUpdateResult>(
    "/permissions/matrix",
    {
      role,
      changes,
    },
  );

  window.dispatchEvent(new Event(PERMISSIONS_CHANGED));

  return response.data;
}
