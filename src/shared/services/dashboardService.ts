import API from "../../services/http";

export interface AdminDashboardStats {
  totalZones: number;
  activeZones: number;
  totalMeters: number;
  activeMeters: number;
  totalUsers: number;
  activeUsers: number;
  totalCustomers: number;
  activeCustomers: number;
  openAlerts: number;
  criticalAlerts: number;
}

export interface BillSummaryItem {
  id: string;
  consumption: number;
  amount: number;
  periodStart: string;
  dueDate: string;
  paidDate: string | null;
}

export interface CustomerDashboardStats {
  meterId: string;
  latestBill: BillSummaryItem | null;
  outstanding: number;
  lastPayment: BillSummaryItem | null;
}

export interface UserStatusSnapshot {
  id: string;
  year: number;
  active: number;
  deactivated: number;
}

export async function getAdminDashboardStats(signal?: AbortSignal) {
  const response = await API.get<AdminDashboardStats>("/dashboard/admin", {
    signal,
  });

  return response.data;
}

export async function getCustomerDashboardStats(
  meterId: string,
  signal?: AbortSignal,
) {
  const response = await API.get<CustomerDashboardStats>(
    `/dashboard/customer/${encodeURIComponent(meterId)}`,
    { signal },
  );

  return response.data;
}

export async function getUserStatusSnapshots(signal?: AbortSignal) {
  const response = await API.get<UserStatusSnapshot[]>(
    "/dashboard/user-status-history",
    { signal },
  );

  return response.data;
}
