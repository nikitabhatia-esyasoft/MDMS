import API from "../../services/http";

export type ThemeMode =
  | "light"
  | "dark"
  | "system";

export type Language =
  | "en"
  | "hi";

export interface UserPreferences {
  theme: ThemeMode;
  language: Language;
}

export type UpdatePreferences =
  Partial<UserPreferences>;

export async function getUserPreferences(
  accessToken: string,
  signal?: AbortSignal,
): Promise<UserPreferences> {
  const response =
    await API.get<UserPreferences>(
      "/profile/preferences",
      {
        signal,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

  return response.data;
}

export async function updateUserPreferences(
  preferences: UpdatePreferences,
  accessToken: string,
): Promise<UserPreferences> {
  const response =
    await API.patch<UserPreferences>(
      "/profile/preferences",
      preferences,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

  return response.data;
}