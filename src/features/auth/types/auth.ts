import type { Role } from "../../../shared/types/role";

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
  role: Role;
}

export interface ForgotPasswordFormData {
  email: string;
}

export interface ResetPasswordFormData {
  password: string;
  confirmPassword: string;
}

export interface AuthSession {
  userId: string;
  name: string;
  email: string;
  role: Role;
  zoneId: string | null;
}
