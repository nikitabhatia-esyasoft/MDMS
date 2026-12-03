import type { Role } from "../../../shared/types/role";

import { getDashboardPath } from "../../../shared/utils/navigation";

export function getLoginDestination(role: Role, state: unknown): string {
  const dashboard = getDashboardPath(role);

  if (typeof state !== "object" || state === null) {
    return dashboard;
  }

  const from = (state as Record<string, unknown>).from;

  if (
    typeof from !== "string" ||
    !from.startsWith("/") ||
    from.startsWith("//") ||
    from.includes("\\")
  ) {
    return dashboard;
  }

  try {
    const url = new URL(from, window.location.origin);

    if (url.origin !== window.location.origin) {
      return dashboard;
    }

    const path = url.pathname;

    if (
      path === "/profile" ||
      path === `/${role}` ||
      path.startsWith(`/${role}/`)
    ) {
      return path + url.search + url.hash;
    }
  } catch {
    return dashboard;
  }

  return dashboard;
}
