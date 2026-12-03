import axios from "axios";

import type { ResetPasswordFormData } from "../types/auth";

interface MessageResponse {
  message: string;
}

const recoveryHttp = axios.create({
  baseURL:
  import.meta.env.VITE_PHASE2_API_URL ??
  "http://localhost:5000/api",
  timeout: 15000,
  allowAbsoluteUrls: false,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function forgotPassword(email: string): Promise<MessageResponse> {
  const response = await recoveryHttp.post<MessageResponse>(
    "/auth/forgot-password",
    {
      email: email.trim(),
    },
  );

  return response.data;
}

export async function resetPassword(
  token: string,
  data: ResetPasswordFormData,
): Promise<MessageResponse> {
  const response = await recoveryHttp.post<MessageResponse>(
    "/auth/reset-password",
    {
      token,
      password: data.password,
      confirmPassword: data.confirmPassword,
    },
  );

  return response.data;
}
