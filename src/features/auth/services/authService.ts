import API from "../../../services/phase2Http";

import type { AuthUser, LoginRequest, LoginResponse } from "../types/auth";

export async function loginUser(request: LoginRequest): Promise<LoginResponse> {
  const response = await API.post<LoginResponse>("/auth/login", request);

  return response.data;
}

export async function getCurrentUser(signal?: AbortSignal): Promise<AuthUser> {
  const response = await API.get<AuthUser>("/auth/me", { signal });

  return response.data;
}
