import { formatDateTime } from "../../../shared/utils/format";
import type {
  CommandStatusCounts,
  MeterCommand,
  MeterCommandType,
} from "../types/bulkCommands";

export function getCommandLabel(
  type: MeterCommandType,
): string {
  switch (type) {
    case "PingMeter":
      return "Ping Meter";

    case "RequestLatestReading":
      return "Request Latest Reading";

    default:
      return type;
  }
}

export function getStatusLabel(
  status: string,
): string {
  switch (status) {
    case "PartiallySucceeded":
      return "Partially succeeded";

    default:
      return status;
  }
}

export function getStatusCounts(
  commands: MeterCommand[],
): CommandStatusCounts {
  const counts: CommandStatusCounts = {
    pending: 0,
    queued: 0,
    processing: 0,
    succeeded: 0,
    failed: 0,
  };

  for (const command of commands) {
    switch (command.status) {
      case "Pending":
        counts.pending++;
        break;

      case "Queued":
        counts.queued++;
        break;

      case "Processing":
        counts.processing++;
        break;

      case "Succeeded":
        counts.succeeded++;
        break;

      case "Failed":
        counts.failed++;
        break;
    }
  }

  return counts;
}

export function getProgress(
  counts: Pick<CommandStatusCounts, "succeeded" | "failed">,
  total: number,
): number {
  if (total <= 0) {
    return 0;
  }

  if (counts.succeeded + counts.failed >= total) return 100;

  return Math.min(
    99,
    Math.round(
      ((counts.succeeded + counts.failed) /
        total) *
        100,
    ),
  );
}

export function isRequestTerminal(
  commands: MeterCommand[],
  total: number,
): boolean {
  return (
    total > 0 &&
    commands.length === total &&
    commands.every(
      (command) =>
        command.status === "Succeeded" ||
        command.status === "Failed",
    )
  );
}

export function formatCommandDate(value?: string | null): string {
  return value ? formatDateTime(value) : "—";
}

export function getExecutionDuration(
  command: MeterCommand,
): string {
  let milliseconds =
    command.executionDurationMs;

  if (
    milliseconds == null &&
    command.startedAt &&
    command.completedAt
  ) {
    milliseconds =
      new Date(command.completedAt).getTime() -
      new Date(command.startedAt).getTime();
  }

  if (
    milliseconds == null ||
    !Number.isFinite(milliseconds) ||
    milliseconds < 0
  ) {
    return "—";
  }

  if (milliseconds < 1000) {
    return `${Math.round(milliseconds)} ms`;
  }

  return `${(milliseconds / 1000).toFixed(2)} s`;
}

export function parseCommandResult(
  command: MeterCommand,
): unknown {
  const raw = command.result;

  if (raw == null) {
    return null;
  }

  if (typeof raw !== "string") {
    return raw;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}
