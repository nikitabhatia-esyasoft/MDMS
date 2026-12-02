import { getById } from "../../../services/api";

import type { UserSettings } from "../../types/models";

import type { ProfileData } from "../types/profile";

export async function getProfile(
  userId: string,
  signal?: AbortSignal,
): Promise<ProfileData> {
  const [user, settings] = await Promise.all([
    getById<ProfileData>("/users", userId, signal),

    getById<UserSettings>("/settings", `SET-${userId}`, signal),
  ]);

  return {
    ...user,

    notificationPreferences: {
      email: settings.emailNotifications,
      sms: settings.smsNotifications,
    },
  };
}
