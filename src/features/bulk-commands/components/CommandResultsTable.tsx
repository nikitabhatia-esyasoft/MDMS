import {
  Fragment,
  useState,
} from "react";

import {
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import type {
  MeterCommand,
  MeterCommandStatus,
} from "../types/bulkCommands";

import {
  formatCommandDate,
  getExecutionDuration,
} from "../utils/commandUtils";

import CommandStatusBadge
  from "./CommandStatusBadge";

import CommandResult
  from "./CommandResult";

interface Props {
  commands: MeterCommand[];
}

type StatusFilter =
  | "All"
  | MeterCommandStatus;

const STATUSES: StatusFilter[] = [
  "All",
  "Pending",
  "Queued",
  "Processing",
  "Succeeded",
  "Failed",
];

export default function CommandResultsTable({
  commands,
}: Props) {
  const [filter, setFilter] =
    useState<StatusFilter>("All");

  const [search, setSearch] =
    useState("");

  const [expandedId, setExpandedId] =
    useState<string | null>(null);

  const normalizedSearch =
    search.trim().toLowerCase();

  const filtered = commands.filter(
    (command) => {
      const matchesStatus =
        filter === "All" ||
        command.status === filter;

      const matchesSearch =
        !normalizedSearch ||
        [
          command.meterId,
          command.meterNumber ?? "",
        ].some((value) =>
          value.toLowerCase().includes(
            normalizedSearch,
          ),
        );

      return matchesStatus && matchesSearch;
    },
  );

  return (
    <section className="bc-section">
      <div className="bc-section-heading">
        <h2>Individual meter commands</h2>

        <span>
          {filtered.length} of {commands.length}
        </span>
      </div>

      <div className="bc-filters">
        <div className="bc-search">
          <input
            placeholder="Search meter..."
            aria-label="Search command results"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <select
          value={filter}
          aria-label="Filter command status"
          onChange={(event) =>
            setFilter(
              event.target.value as StatusFilter,
            )
          }
        >
          {STATUSES.map((status) => (
            <option
              key={status}
              value={status}
            >
              {status === "All"
                ? "All statuses"
                : status}
            </option>
          ))}
        </select>
      </div>

      <div className="bc-table-wrapper">
        <table className="bc-table">
          <thead>
            <tr>
              <th>Meter</th>
              <th>Status</th>
              <th>Attempts</th>
              <th>Started at</th>
              <th>Completed at</th>
              <th>Duration</th>
              <th>Details</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((command) => {
              const expanded =
                expandedId === command.commandId;

              return (
                <Fragment key={command.commandId}>
                  <tr>
                    <td>
                      <strong>
                        {command.meterNumber ??
                          command.meterId}
                      </strong>
                    </td>

                    <td>
                      <CommandStatusBadge
                        status={command.status}
                      />
                    </td>

                    <td>
                      {command.attemptCount}
                    </td>

                    <td>
                      {formatCommandDate(
                        command.startedAt,
                      )}
                    </td>

                    <td>
                      {formatCommandDate(
                        command.completedAt,
                      )}
                    </td>

                    <td>
                      {getExecutionDuration(command)}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="bc-button bc-secondary"
                        aria-expanded={expanded}
                        onClick={() =>
                          setExpandedId(
                            expanded
                              ? null
                              : command.commandId,
                          )
                        }
                      >
                        {expanded ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )}

                        {expanded ? "Hide" : "View"}
                      </button>
                    </td>
                  </tr>

                  {expanded && (
                    <tr>
                      <td colSpan={7}>
                        <CommandResult
                          command={command}
                        />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="bc-empty"
                >
                  No matching commands found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
