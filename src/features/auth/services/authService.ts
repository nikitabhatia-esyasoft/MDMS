import {
  getById,
  getCollection,
} from "../../../services/api";

import type {
  User,
} from "../../../shared/types/models";

import type {
  Role,
} from "../../../shared/types/role";

export async function getDemoUser(
  role: Role,
  signal?: AbortSignal
): Promise<User> {
  const demoIds: Record<Role, string> = {
    user: "USR-001",
    zone: "ADM-001",
    enterprise: "ENT-001",
  };

  return getById<User>(
    "/users",
    demoIds[role],
    signal
  );
}

export function findUserByEmail(
  email: string,
  signal?: AbortSignal
) {
  return getCollection<User>(
    "/users",
    { email },
    signal
  );
}