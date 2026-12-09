import type {
  MeterCommand,
} from "../types/bulkCommands";

import {
  formatCommandDate,
  parseCommandResult,
} from "../utils/commandUtils";

interface Props {
  command: MeterCommand;
}

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function displayValue(
  value: unknown,
): string {
  if (value == null) {
    return "—";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (
    typeof value === "string" ||
    typeof value === "number"
  ) {
    return String(value);
  }

  return JSON.stringify(value);
}

function displayDate(
  value: unknown,
): string {
  return typeof value === "string"
    ? formatCommandDate(value)
    : "—";
}

export default function CommandResult({
  command,
}: Props) {
  const result =
    parseCommandResult(command);

  return (
    <div className="bc-result-panel">
      <div className="bc-result-grid">
        <div>
          <span>Command ID</span>

          <strong>{command.commandId}</strong>
        </div>

        <div>
          <span>Meter ID</span>

          <strong>{command.meterId}</strong>
        </div>

        <div>
          <span>Created at</span>

          <strong>
            {formatCommandDate(command.createdAt)}
          </strong>
        </div>

        <div>
          <span>Started at</span>

          <strong>
            {formatCommandDate(command.startedAt)}
          </strong>
        </div>

        <div>
          <span>Last attempt</span>

          <strong>
            {formatCommandDate(command.lastAttemptAt)}
          </strong>
        </div>

        <div>
          <span>Completed at</span>

          <strong>
            {formatCommandDate(command.completedAt)}
          </strong>
        </div>
      </div>

      {command.errorMessage && (
        <div className="bc-error" role="alert">
          <strong>
            Execution error
          </strong>

          <div>
            {command.errorMessage}
          </div>
        </div>
      )}

      {isRecord(result) &&
        command.commandType === "PingMeter" && (
          <div className="bc-result-grid">
            <div>
              <span>Reachable</span>

              <strong>
                {displayValue(result.reachable)}
              </strong>
            </div>

            <div>
              <span>Simulated</span>

              <strong>
                {displayValue(result.simulated)}
              </strong>
            </div>

            <div>
              <span>Checked at</span>

              <strong>
                {displayDate(result.checkedAt)}
              </strong>
            </div>

            <div>
              <span>Last reading</span>

              <strong>
                {displayDate(result.lastReadingAt)}
              </strong>
            </div>
          </div>
        )}

      {isRecord(result) &&
        command.commandType ===
          "RequestLatestReading" && (
          <div className="bc-result-grid">
            <div>
              <span>Reading ID</span>

              <strong>
                {displayValue(result.readingId)}
              </strong>
            </div>

            <div>
              <span>Consumption</span>

              <strong>
                {typeof result.consumptionKwh ===
                "number"
                  ? `${result.consumptionKwh} kWh`
                  : "—"}
              </strong>
            </div>

            <div>
              <span>Cumulative reading</span>

              <strong>
                {typeof result.cumulativeReading ===
                "number"
                  ? `${result.cumulativeReading} kWh`
                  : "—"}
              </strong>
            </div>

            <div>
              <span>Reading timestamp</span>

              <strong>
                {displayDate(
                  result.readingTimestamp ??
                    result.timestamp,
                )}
              </strong>
            </div>

            <div>
              <span>Retrieved at</span>

              <strong>
                {displayDate(result.retrievedAt)}
              </strong>
            </div>
          </div>
        )}

      {result !== null && (
        <details>
          <summary>View raw execution result</summary>

          <pre className="bc-json">
            {typeof result === "string"
              ? result
              : JSON.stringify(result, null, 2)}
          </pre>
        </details>
      )}

      {result === null &&
        !command.errorMessage && (
          <p>
            No execution result is available yet.
          </p>
        )}
    </div>
  );
}
