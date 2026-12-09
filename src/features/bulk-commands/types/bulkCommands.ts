export type MeterCommandType =
  | "PingMeter"
  | "RequestLatestReading";

export type MeterCommandStatus =
  | "Pending"
  | "Queued"
  | "Processing"
  | "Succeeded"
  | "Failed";

export type BulkCommandStatus =
  | "Pending"
  | "Processing"
  | "Succeeded"
  | "PartiallySucceeded"
  | "Failed";

export interface CreateBulkCommandRequest {
  meterIds: string[];

  commandType: MeterCommandType;
}

export interface CreateBulkCommandResponse {
  requestId: string;
  commandType: MeterCommandType;
  status: BulkCommandStatus;
  totalCommands: number;
  createdAt: string;
  isReplay: boolean;
  startedAt: string | null;
  completedAt: string | null;
}

export interface MeterCommand {
  commandId: string;

  meterId: string;

  meterNumber: string;

  commandType: MeterCommandType;

  status: MeterCommandStatus;

  attemptCount: number;

  result: string | null;

  errorMessage: string | null;

  createdAt: string;

  startedAt: string | null;

  lastAttemptAt: string | null;

  completedAt: string | null;

  executionDurationMs: number | null;
}

export interface BulkCommandRequest {
  requestId: string;

  commandType: MeterCommandType;

  status: BulkCommandStatus;

  pendingCommands: number;

  successfulCommands: number;

  failedCommands: number;

  totalCommands: number;

  createdAt: string;

  startedAt: string | null;

  completedAt: string | null;
}

export interface BulkCommandSubmission {
  requestId: string;

  totalCommands: number;

  commandType: MeterCommandType;
}
