import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  RefreshCw,
  Terminal,
} from "lucide-react";

import {
  useBulkCommandDetails,
} from "../hooks/useBulkCommandDetails";

import {
  formatCommandDate,
  getCommandLabel,
  getStatusCounts,
} from "../utils/commandUtils";

import CommandViewGuard
  from "../components/CommandViewGuard";

import CommandProgress
  from "../components/CommandProgress";

import CommandStatusBadge
  from "../components/CommandStatusBadge";

import CommandResultsTable
  from "../components/CommandResultsTable";

import CommandConnectionIndicator
  from "../components/CommandConnectionIndicator";

import CommandAnalyticsPanel
  from "../components/CommandAnalyticsPanel";

import AdvancedCommandActions
  from "../components/AdvancedCommandActions";

import { usePermissions }
  from "../../../shared/permissions/usePermissions";

import { PERMISSIONS }
  from "../../../shared/permissions/permissions";

import "../bulkCommands.css";

export default function BulkCommandDetails() {
  const { requestId } =
    useParams<{ requestId: string }>();

  if (!requestId) {
    return (
      <div className="bc-error" role="alert">
        Invalid command request ID.
      </div>
    );
  }

  return (
    <CommandViewGuard>
      <DetailsContent
        key={requestId}
        requestId={requestId}
      />
    </CommandViewGuard>
  );
}

function DetailsContent({
  requestId,
}: {
  requestId: string;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const canRetry = can(PERMISSIONS.COMMANDS_VIEW)
    && can(PERMISSIONS.COMMANDS_CREATE)
    && can(PERMISSIONS.COMMANDS_RETRY);
  const canExport = can(PERMISSIONS.COMMANDS_VIEW)
    && can(PERMISSIONS.COMMANDS_EXPORT);

  const {
    data,
    loading,
    refreshing,
    error,
    lastUpdatedAt,
    refresh,
    connectionStatus,
    accessDenied,
    terminal,
  } = useBulkCommandDetails(requestId);

  if (loading) {
    return (
      <div className="bc-state">
        Loading command details...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bc-page">
        <Link
          to=".."
          relative="path"
          className="bc-back-link"
        >
          <ArrowLeft size={16} />

          Back to history
        </Link>

        <div className="bc-error" role="alert">
          {error || "Command request not found."}
        </div>

        <button
          type="button"
          className="bc-button bc-secondary"
          onClick={refresh}
          disabled={refreshing || accessDenied}
        >
          Retry
        </button>
      </div>
    );
  }

  const { summary: request, commands } = data;

  const counts =
    getStatusCounts(commands);

  const total =
    request.totalCommands;

  const status = request.status;

  return (
    <section className="bc-page">
      <Link
        to=".."
        relative="path"
        className="bc-back-link"
      >
        <ArrowLeft size={16} />

        Back to history
      </Link>

      <header className="bc-page-header">
        <div className="bc-heading">
          <div className="bc-heading-icon">
            <Terminal size={25} />
          </div>

          <div>
            <h1>Bulk Command Details</h1>

            <p>
              {request.requestId}
            </p>
          </div>
        </div>

        <div className="bc-header-actions">
          <CommandConnectionIndicator status={connectionStatus} />

          <CommandStatusBadge status={status} />

          <button
            type="button"
            className="bc-button bc-secondary"
            disabled={refreshing || accessDenied}
            onClick={refresh}
          >
            <RefreshCw
              size={16}
              className={
                refreshing
                  ? "bc-spin"
                  : ""
              }
            />

            Refresh
          </button>
        </div>
      </header>

      {error && (
        <div className="bc-error" role="alert">
          Refresh failed: {error}

          <div>
            Showing the last available results.
          </div>
        </div>
      )}

      <section className="bc-section">
        <div className="bc-result-grid">
          <div>
            <span>Command</span>

            <strong>
              {getCommandLabel(
                request.commandType,
              )}
            </strong>
          </div>

          <div>
            <span>Started at</span>
            <strong>{formatCommandDate(request.startedAt)}</strong>
          </div>

          <div>
            <span>Completed at</span>
            <strong>{formatCommandDate(request.completedAt)}</strong>
          </div>

          <div>
            <span>Created at</span>

            <strong>
              {formatCommandDate(
                request.createdAt,
              )}
            </strong>
          </div>

          <div>
            <span>Last refreshed</span>

            <strong>
              {formatCommandDate(
                lastUpdatedAt?.toISOString(),
              )}
            </strong>
          </div>

          <div>
            <span>Monitoring</span>

            <CommandConnectionIndicator status={connectionStatus} />
          </div>
        </div>
      </section>

      {commands.length !== total && (
        <div className="bc-info">
          Received {commands.length} of {total}
          command records. Progress may be
          incomplete.
        </div>
      )}

      <CommandProgress
        counts={counts}
        total={total}
      />

      <AdvancedCommandActions
        key={requestId}
        requestId={requestId}
        failedCommands={commands
          .filter((command) => command.status === "Failed")
          .map((command) => ({
            commandId: command.commandId,
            meterNumber: command.meterNumber,
            errorMessage: command.errorMessage,
          }))}
        terminal={terminal}
        canRetry={canRetry}
        canExport={canExport}
        onRetryCreated={(newRequestId) => {
          const basePath = location.pathname.startsWith("/enterprise/")
            ? "/enterprise/bulk-commands/history"
            : "/zone/bulk-commands/history";
          navigate(`${basePath}/${encodeURIComponent(newRequestId)}`);
        }}
      />

      <CommandAnalyticsPanel
        key={requestId}
        requestId={requestId}
        revision={lastUpdatedAt?.getTime() ?? 0}
      />

      <CommandResultsTable
        commands={commands}
      />
    </section>
  );
}
