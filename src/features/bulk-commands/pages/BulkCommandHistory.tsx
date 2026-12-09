import {
  useEffect,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  ClipboardList,
  Plus,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  getBulkCommandHistory,
  getBulkCommandReadError,
} from "../services/bulkCommandService";

import type {
  BulkCommandHistoryResponse,
} from "../types/bulkCommands";

import {
  formatCommandDate,
  getCommandLabel,
  getProgress,
} from "../utils/commandUtils";

import {
  usePermissions,
} from "../../../shared/permissions/usePermissions";

import {
  PERMISSIONS,
} from "../../../shared/permissions/permissions";

import CommandViewGuard
  from "../components/CommandViewGuard";

import CommandStatusBadge
  from "../components/CommandStatusBadge";

import "../bulkCommands.css";

const PAGE_SIZE = 20;

export default function BulkCommandHistory() {
  return (
    <CommandViewGuard>
      <HistoryContent />
    </CommandViewGuard>
  );
}

function HistoryContent() {
  const { can } =
    usePermissions();

  const [data, setData] =
    useState<BulkCommandHistoryResponse | null>(
      null,
    );

  const [page, setPage] =
    useState(1);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [refreshVersion, setRefreshVersion] =
    useState(0);

  const [search, setSearch] =
    useState("");

  useEffect(() => {
    const controller =
      new AbortController();

    getBulkCommandHistory(
      {
        page,
        pageSize: PAGE_SIZE,
      },
      controller.signal,
    )
      .then((response) => {
        if (controller.signal.aborted) {
          return;
        }

        setData(response);

        setError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          getBulkCommandReadError(err),
        );

        setData(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [page, refreshVersion]);

  function changePage(nextPage: number) {
    setLoading(true);

    setPage(nextPage);
  }

  function refresh() {
    setLoading(true);

    setRefreshVersion(
      (previous) => previous + 1,
    );
  }

  const normalizedSearch =
    search.trim().toLowerCase();

  const requests =
    (data?.data ?? []).filter(
      (request) =>
        !normalizedSearch ||
        [
          request.requestId,
          request.commandType,
          getCommandLabel(request.commandType),
          request.status,
        ].some((value) =>
          value.toLowerCase().includes(
            normalizedSearch,
          ),
        ),
    );

  return (
    <section className="bc-page">
      <header className="bc-page-header">
        <div className="bc-heading">
          <div className="bc-heading-icon">
            <ClipboardList size={25} />
          </div>

          <div>
            <h1>Bulk Command History</h1>

            <p>
              Monitor previously submitted
              meter commands.
            </p>
          </div>
        </div>

        <div className="bc-header-actions">
          <button
            type="button"
            className="bc-button bc-secondary"
            disabled={loading}
            onClick={refresh}
          >
            <RefreshCw size={16} />

            Refresh
          </button>

          {can(PERMISSIONS.BULK_COMMANDS_CREATE) && (
            <Link
              to=".."
              relative="path"
              className="bc-button bc-primary"
            >
              <Plus size={16} />

              New command
            </Link>
          )}
        </div>
      </header>

      <section className="bc-section">
        <div className="bc-section-heading">
          <h2>Submitted requests</h2>

          <span>
            {data?.items ?? 0} requests
          </span>
        </div>

        <div className="bc-search">
          <input
            placeholder="Search current page..."
            aria-label="Search command history"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        {loading ? (
          <div className="bc-state">
            Loading command history...
          </div>
        ) : error ? (
          <div className="bc-error" role="alert">
            {error}
          </div>
        ) : (
          <div className="bc-table-wrapper">
            <table className="bc-table">
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Command</th>
                  <th>Meters</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Created at</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => {
                  const status = request.status;
                  const progress = getProgress(
                    { succeeded: request.successfulCommands, failed: request.failedCommands },
                    request.totalCommands,
                  );

                  return (
                    <tr key={request.requestId}>
                      <td>
                        <strong
                          title={request.requestId}
                        >
                          {request.requestId.slice(0, 12)}
                        </strong>
                      </td>

                      <td>
                        {getCommandLabel(
                          request.commandType,
                        )}
                      </td>

                      <td>
                        {request.totalCommands}
                      </td>

                      <td>

                        <CommandStatusBadge status={status} />
                      </td>

                      <td>
                          <div className="bc-mini-progress">
                            <div>
                              <span
                                style={{
                                  width: `${progress}%`,
                                }}
                              />
                            </div>

                            <small>
                              {progress}%
                            </small>
                          </div>
                      </td>

                      <td>
                        {formatCommandDate(
                          request.createdAt,
                        )}
                      </td>

                      <td>
                        <Link
                          to={encodeURIComponent(
                            request.requestId,
                          )}
                          className="bc-button bc-secondary"
                        >
                          View details
                        </Link>
                      </td>
                    </tr>
                  );
                })}

                {requests.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="bc-empty"
                    >
                      No command requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="bc-pagination">
          <button
            type="button"
            className="bc-button bc-secondary"
            disabled={
              page <= 1 || loading
            }
            onClick={() =>
              changePage(page - 1)
            }
          >
            <ChevronLeft size={16} />

            Previous
          </button>

          <span>
            Page {data?.page ?? page} of{" "}
            {Math.max(data?.pages ?? 1, 1)}
          </span>

          <button
            type="button"
            className="bc-button bc-secondary"
            disabled={
              loading ||
              page >= (data?.pages ?? 1)
            }
            onClick={() =>
              changePage(page + 1)
            }
          >
            Next

            <ChevronRight size={16} />
          </button>
        </div>
      </section>
    </section>
  );
}
