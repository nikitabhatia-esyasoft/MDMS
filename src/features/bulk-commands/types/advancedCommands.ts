export interface RetryBulkCommandRequest {
  commandIds: string[] | null;
}

export interface RetryBulkCommandResponse {
  requestId: string;
  commandType: string;
  status: string;
  totalCommands: number;
  createdAt: string;
  isReplay: boolean;
}

export interface CommandAnalytics {
  requestId: string;
  totalCommands: number;
  pending: number;
  queued: number;
  processing: number;
  succeeded: number;
  failed: number;
  completed: number;
  totalAttempts: number;
  retriedCommands: number;
  successRate: number;
  failureRate: number;
  completionRate: number;
  averageExecutionMilliseconds: number;
  maximumExecutionMilliseconds: number;
  firstStartedAt: string | null;
  lastCompletedAt: string | null;
}
