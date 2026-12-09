import API from "../../services/http";

import { DISPLAY_POLICY_CHANGED } from "../policies/displayPolicy";

import type { ZoneSettings, EnterpriseSettings } from "../types/models";

import type {
  ProfileFormData,
  SecurityFormData,
  NotificationPreferences,
} from "../profile/types/profile";

interface SettingsWriteResult {
  message: string;
  requiresLogin: boolean;
}

export async function updateProfile(
  data: ProfileFormData & {
    currentPassword?: string;
  },
) {
  const response = await API.put<SettingsWriteResult>("/profile", data);

  return response.data;
}

export async function changePassword(data: SecurityFormData) {
  const response = await API.put<SettingsWriteResult>(
    "/profile/password",
    data,
  );

  return response.data;
}

export async function updateNotificationPreferences(
  data: NotificationPreferences,
) {
  const response = await API.put<SettingsWriteResult>(
    "/profile/notifications",
    {
      emailNotifications: data.email,
      smsNotifications: data.sms,
    },
  );

  return response.data;
}

export async function updateZoneSettings(
  data: Omit<ZoneSettings, "id" | "scope" | "zoneId">,
) {
  const response = await API.put<SettingsWriteResult>("/settings/zone", data);

  return response.data;
}

export async function updateEnterpriseSettings(
  data: Omit<EnterpriseSettings, "id" | "scope">,
) {
  const response = await API.put<SettingsWriteResult>(
    "/settings/enterprise",
    data,
  );

  window.dispatchEvent(new Event(DISPLAY_POLICY_CHANGED));

  return response.data;
}
