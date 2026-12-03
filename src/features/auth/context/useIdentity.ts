import { useAuth } from "./useAuth";

import type { Role } from "../../../shared/types/role";

export function useIdentity(role?: Role) {
  const { session } = useAuth();

  if (!session) {
    throw new Error("An authenticated session is required.");
  }

  if (role && session.role !== role) {
    throw new Error("The current account has an invalid role.");
  }

  return session;
}
