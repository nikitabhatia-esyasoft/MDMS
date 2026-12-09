export interface BulkCommandChangedEvent {
  requestId: string;
  totalCommands: number;
  pending: number;
  queued: number;
  processing: number;
  succeeded: number;
  failed: number;
  changedAt: string;
}

export type CommandConnectionStatus =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "polling"
  | "completed"
  | "denied";
