import API from "../../../services/http";

import type {
  ProfileData,
} from "../types/profile";

export async function getProfile(
  userId: string,
  signal?: AbortSignal
): Promise<ProfileData> {
  const response = await API.get<ProfileData>(
    `/users/${encodeURIComponent(userId)}`,
    { signal }
  );

  return response.data;
}