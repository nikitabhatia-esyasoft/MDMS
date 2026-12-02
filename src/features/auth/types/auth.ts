import type { Role } from "../../../shared/types/role";

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  zoneId: string | null;
  status: "Active" | "Deactivated";
  meterCount: number;
  mustChangePassword: boolean;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  user: AuthUser;
}

export interface AuthSession {
  userId: string;
  name: string;
  email: string;
  role: Role;
  zoneId: string | null;
  mustChangePassword: boolean;
}

export interface StoredCredential {
  accessToken: string;
  expiresAt: string;
}

export interface ForgotPasswordFormData {
  email: string;
}

export interface ResetPasswordFormData {
  password: string;
  confirmPassword: string;
}
