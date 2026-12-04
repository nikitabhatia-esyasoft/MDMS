import API from "../../../services/http";

export interface SessionStatus {
  timeoutMinutes: number;
  lastActivityAt: string;
  expiresAt: string;
  serverTime: string;
}

export async function getSessionStatus(
  signal?: AbortSignal,
): Promise<SessionStatus> {
  const response = await API.get<SessionStatus>("/auth/session", {
    signal,
    timeout: 5000,
  });

  return response.data;
}

export async function recordSessionActivity(
  signal?: AbortSignal,
): Promise<SessionStatus> {
  const response = await API.post<SessionStatus>(
    "/auth/session/activity",
    undefined,
    {
      signal,
      timeout: 5000,
    },
  );

  return response.data;
}

export async function revokeSession(accessToken: string): Promise<void> {
  const baseURL = (
    import.meta.env.VITE_PHASE2_API_URL ?? "http://localhost:5000/api"
  ).replace(/\/+$/, "");

  const response = await fetch(`${baseURL}/auth/logout`, {
    method: "POST",

    headers: {
      Authorization: `Bearer ${accessToken}`,
    },

    keepalive: true,
  });

  if (!response.ok && response.status !== 401) {
    throw new Error("Unable to revoke the server session.");
  }
}
