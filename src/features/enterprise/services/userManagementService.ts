import API from "../../../services/http";

export interface UpdateUserInput {
  name: string;
  email: string;
  phone: string;
}

export interface UserWriteResult {
  id: string;
  message: string;
  credentialsEmailAccepted: boolean | null;
}

export async function updateUser(
  id: string,
  data: UpdateUserInput,
): Promise<UserWriteResult> {
  const response = await API.put<UserWriteResult>(
    `/users/${encodeURIComponent(id)}`,
    data,
    {
      timeout: 150000,
    },
  );

  return response.data;
}

export async function setUserStatus(
  id: string,
  isActive: boolean,
): Promise<UserWriteResult> {
  const response = await API.patch<UserWriteResult>(
    `/users/${encodeURIComponent(id)}/status`,
    {
      isActive,
    },
  );

  return response.data;
}