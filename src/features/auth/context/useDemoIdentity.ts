import { useAuth } from "./useAuth";

import type { Role } from "../../../shared/types/role";

const demoIds: Record<Role, string> = {
  user: "USR-001",
  zone: "ADM-001",
  enterprise: "ENT-001",
};

export function useDemoIdentity(role: Role) {
  const { session } = useAuth();

  const matchingSession = session?.role === role ? session : null;

  return {
    userId: matchingSession?.userId ?? demoIds[role],

    zoneId:
      role === "enterprise" ? null : (matchingSession?.zoneId ?? "ZONE-001"),

    name:
      matchingSession?.name ??
      (role === "user"
        ? "Consumer"
        : role === "zone"
          ? "Zone Administrator"
          : "Enterprise Administrator"),
  };
}
