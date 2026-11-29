import type { Role } from "../types/role";

export function getDashboardPath(
  role?: Role
): string {
  return role
    ? `/${role}/dashboard`
    : "/login";
}