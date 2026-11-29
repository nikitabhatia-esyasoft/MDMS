import type { Role } from "../../types/role";

export interface NotificationPreferences {
  email: boolean;
  sms: boolean;
}

export interface ProfileData {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  zoneId: string | null;

  notificationPreferences?: NotificationPreferences;
}

export interface ProfileFormData {
  name: string;
  email: string;
  phone: string;
}

export interface SecurityFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export type ProfileTab =
  | "profile"
  | "security"
  | "notifications";