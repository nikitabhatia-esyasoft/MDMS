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
  status: "Active" | "Deactivated";
  lastSynced: string | null;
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
  paidDate: string | null;
}

export interface BillDay {
  id: string;
  billId: string;
  date: string;
  reading: number;
  consumption: number;
  cost: number;
  notes?: string;
  energyCharge?: number;
  fixedCharge?: number;
  taxAmount?: number;
  lateFee?: number;
}

export interface ConsumerNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  createdAt: string;
  read: boolean;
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
