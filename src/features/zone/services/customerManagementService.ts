import API from "../../../services/http";

export interface CustomerDetailsInput {
  name: string;
  email: string;
  phone: string;
}

export interface CustomerWriteResult {
  id: string;
  message: string;
  credentialsEmailAccepted: boolean | null;
}

export async function createCustomer(
  data: CustomerDetailsInput,
): Promise<CustomerWriteResult> {
  const response = await API.post<CustomerWriteResult>(
    "/customers",
    data,
    {
      timeout: 150000,
    },
  );

  return response.data;
}

export async function updateCustomer(
  id: string,
  data: CustomerDetailsInput,
): Promise<CustomerWriteResult> {
  const response = await API.put<CustomerWriteResult>(
    `/customers/${encodeURIComponent(id)}`,
    data,
    {
      timeout: 150000,
    },
  );

  return response.data;
}

export async function setCustomerStatus(
  id: string,
  isActive: boolean,
): Promise<CustomerWriteResult> {
  const response = await API.patch<CustomerWriteResult>(
    `/customers/${encodeURIComponent(id)}/status`,
    {
      isActive,
    },
  );

  return response.data;
}