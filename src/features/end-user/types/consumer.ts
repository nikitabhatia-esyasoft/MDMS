export interface Consumer {
  id: string;
  name: string;
  email: string;
  phone: string;
  zoneId: string;
}

export interface ConsumerMeter {
  id: string;
  ownerId: string;
  zoneId: string;
  meterNumber: string;
  status: "Active" | "Inactive";
  lastSyncedAt: string;
  lastReading: number;
}

export interface ConsumerZone {
  id: string;
  name: string;
}

export type BillStatus = "Paid" | "Pending" | "Overdue";

export interface Bill {
  id: string;
  userId: string;
  meterId: string;
  month: string;
  amount: number;
  consumption: number;
  dueDate: string;
  status: BillStatus;
  paidAt?: string | null;
}

export interface BillDay {
  id: string;
  billId: string;
  date: string;
  reading: number;
  consumption: number;
  cost: number;
  notes?: string;
}

export interface ConsumerNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  createdAt: string;
  isRead: boolean;
}

export interface PaginatedResponse<T> {
  first: number;
  prev: number | null;
  next: number | null;
  last: number;
  pages: number;
  items: number;
  data: T[];
}
