import { Link } from "react-router-dom";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Radio,
  Gauge,
  Search,
  RefreshCw,
  CheckCircle,
  Terminal,
  Copy,
} from "lucide-react";

import {
  getLiveMeterOptions,
} from "../../live-readings/services/liveMonitoringService";

import type {
  LiveMeterOption,
} from "../../live-readings/types/liveMonitoring";

import {
  PERMISSIONS,
} from "../../../shared/permissions/permissions";

import {
  usePermissions,
} from "../../../shared/permissions/usePermissions";

import {
  createBulkCommand,
  getBulkCommandError,
} from "../services/bulkCommandService";

import type {
  BulkCommandSubmission,
  MeterCommandType,
} from "../types/bulkCommands";

import MeterSelectionTable
  from "../components/MeterSelectionTable";

import ConfirmBulkCommand
  from "../components/ConfirmBulkCommand";

import "../bulkCommands.css";

const MAX_SELECTED_METERS = 100;

interface PendingSubmission {
  key: string;

  meterIds: string[];

  commandType: MeterCommandType;
}

export default function BulkCommands() {
  const {
    can,
    loading: permissionsLoading,
    error: permissionsError,
  } = usePermissions();

  const allowed = can(
    PERMISSIONS.BULK_COMMANDS_CREATE,
  );

  if (permissionsLoading) {
    return (
      <div className="bc-state">
        Loading permissions...
      </div>
    );
  }

  if (permissionsError) {
    return (
      <div className="bc-error" role="alert">
        {permissionsError}
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="bc-error" role="alert">
        You do not have permission to submit
        bulk meter commands.
      </div>
    );
  }

  return <BulkCommandForm />;
}

function BulkCommandForm() {
  const { can } = usePermissions();
  const canViewHistory = can(PERMISSIONS.BULK_COMMANDS_VIEW);

  const [meters, setMeters] =
    useState<LiveMeterOption[]>([]);

  const [selectedIds, setSelectedIds] =
    useState<string[]>([]);

  const [commandType, setCommandType] =
    useState<MeterCommandType>("PingMeter");

  const [search, setSearch] =
    useState("");

  const [zoneFilter, setZoneFilter] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [loadError, setLoadError] =
    useState<string | null>(null);

  const [selectionError, setSelectionError] =
    useState<string | null>(null);

  const [submissionError, setSubmissionError] =
    useState<string | null>(null);

  const [refreshCount, setRefreshCount] =
    useState(0);

  const [submitting, setSubmitting] =
    useState(false);

  const [pending, setPending] =
    useState<PendingSubmission | null>(null);

  const [success, setSuccess] =
    useState<BulkCommandSubmission | null>(
      null,
    );

  const [copied, setCopied] =
    useState(false);

  const submittingRef = useRef(false);

  const submissionKeys = useRef(new Map<string, string>());

  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(() => {
      setLoading(true);

      setLoadError(null);

      getLiveMeterOptions(
        search.trim(),
        controller.signal,
      )
        .then((data) => {
          if (controller.signal.aborted) {
            return;
          }

          setMeters(
            data.filter(
              (meter) => meter.isActive,
            ),
          );
        })
        .catch(() => {
          if (controller.signal.aborted) {
            return;
          }

          setLoadError("Unable to load meters. Use Refresh meters to try again.");

          setMeters([]);
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setLoading(false);
          }
        });
    }, 300);

    return () => {
      window.clearTimeout(timer);

      controller.abort();
    };
  }, [search, refreshCount]);

  const zones = useMemo(
    () =>
      [...new Set(
        meters.map(
          (meter) => meter.zoneId,
        ),
      )].sort(),
    [meters],
  );

  const visibleMeters = useMemo(
    () =>
      meters.filter(
        (meter) =>
          !zoneFilter ||
          meter.zoneId === zoneFilter,
      ),
    [meters, zoneFilter],
  );

  const hiddenSelectedCount =
    selectedIds.filter(
      (id) =>
        !visibleMeters.some(
          (meter) => meter.id === id,
        ),
    ).length;

  function toggleMeter(meterId: string) {
    setSelectionError(null);

    if (selectedIds.includes(meterId)) {
      setSelectedIds((previous) =>
        previous.filter(
          (id) => id !== meterId,
        ),
      );

      return;
    }

    if (
      selectedIds.length >=
      MAX_SELECTED_METERS
    ) {
      setSelectionError(
        `You can select a maximum of ${MAX_SELECTED_METERS} meters.`,
      );

      return;
    }

    setSelectedIds((previous) => [
      ...previous,
      meterId,
    ]);
  }

  function toggleAllVisible() {
    setSelectionError(null);

    const visibleIds =
      visibleMeters.map(
        (meter) => meter.id,
      );

    const allSelected =
      visibleIds.length > 0 &&
      visibleIds.every(
        (id) => selectedIds.includes(id),
      );

    if (allSelected) {
      setSelectedIds((previous) =>
        previous.filter(
          (id) => !visibleIds.includes(id),
        ),
      );

      return;
    }

    const combined = [
      ...new Set([
        ...selectedIds,
        ...visibleIds,
      ]),
    ];

    if (
      combined.length >
      MAX_SELECTED_METERS
    ) {
      setSelectionError(
        `Selecting all visible meters would exceed the limit of ${MAX_SELECTED_METERS}.`,
      );

      return;
    }

    setSelectedIds(combined);
  }

  function clearSelection() {
    setSelectedIds([]);

    setSelectionError(null);
  }

  function reviewCommand() {
    if (
      selectedIds.length === 0 ||
      submittingRef.current
    ) {
      return;
    }

    setSubmissionError(null);

    setSuccess(null);

    const sortedIds =
      [...selectedIds].sort();

    const fingerprint = JSON.stringify([commandType, sortedIds]);
    const key = submissionKeys.current.get(fingerprint)
      ?? (globalThis.crypto.randomUUID?.()
        ?? Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), (byte) =>
          byte.toString(16).padStart(2, "0")).join(""));
    submissionKeys.current.set(fingerprint, key);
    setPending({ key, meterIds: sortedIds, commandType });
  }

  async function submitCommand() {
    if (
      !pending ||
      submittingRef.current
    ) {
      return;
    }

    submittingRef.current = true;

    setSubmitting(true);

    setSubmissionError(null);

    try {
      const response =
        await createBulkCommand(
          {
            meterIds: pending.meterIds,

            commandType:
              pending.commandType,
          },
          pending.key,
        );

      setSuccess(response);

      setSelectedIds([]);

      setPending(null);

      setCopied(false);

      submissionKeys.current.delete(JSON.stringify([pending.commandType, pending.meterIds]));
    } catch (error) {
      setSubmissionError(
        getBulkCommandError(error),
      );
    } finally {
      submittingRef.current = false;

      setSubmitting(false);
    }
  }

  function cancelConfirmation() {
    if (submittingRef.current) {
      return;
    }

    setPending(null);

    setSubmissionError(null);
  }

  async function copyRequestId() {
    if (!success) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        success.requestId,
      );

      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const controlsDisabled =
    submitting || pending !== null;

  return (
    <section className="bc-page">
      <header className="bc-page-header">
        <div className="bc-heading">
          <div className="bc-heading-icon">
            <Terminal size={25} />
          </div>

          <div>
            <h1>Bulk Meter Commands</h1>

            <p>
              Execute operations across multiple
              smart meters.
            </p>
          </div>
        </div>

        <div className="bc-header-actions">
          {canViewHistory && (
            <Link
              to="history"
              className="bc-button bc-secondary"
            >
              Command history
            </Link>
          )}

          <button
            type="button"
            className="bc-button bc-secondary"
            disabled={controlsDisabled}
            onClick={() => {
              setLoading(true);

              setRefreshCount(
                (previous) => previous + 1,
              );
            }}
          >
            <RefreshCw size={16} />

            Refresh meters
          </button>
        </div>
      </header>

      {success && (
        <div
          className="bc-success"
          role="status"
        >
          <CheckCircle size={25} />

          <div className="bc-success-content">
            <h3>
              Bulk command submitted successfully
            </h3>

            <p>
              {success.totalCommands} meter commands
              have been accepted for asynchronous
              processing.
            </p>

            <p>
              Request ID:{" "}
              <strong>
                {success.requestId}
              </strong>
            </p>

            <button
              type="button"
              className="bc-button bc-secondary"
              onClick={() =>
                void copyRequestId()
              }
            >
              <Copy size={15} />

              {copied
                ? "Copied"
                : "Copy request ID"}
            </button>
            {canViewHistory && (
              <Link
                to={"history/" + encodeURIComponent(success.requestId)}
                className="bc-button bc-primary"
              >
                Track execution
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="bc-section">
        <h2>Select command</h2>

        <div className="bc-command-grid">
          <button
            type="button"
            disabled={controlsDisabled}
            aria-pressed={
              commandType === "PingMeter"
            }
            className={
              `bc-command-card ${
                commandType === "PingMeter"
                  ? "bc-command-selected"
                  : ""
              }`
            }
            onClick={() =>
              setCommandType("PingMeter")
            }
          >
            <Radio size={28} />

            <div>
              <strong>Ping Meter</strong>

              <p>
                Check simulated meter reachability
                using recent reading activity.
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={controlsDisabled}
            aria-pressed={
              commandType ===
              "RequestLatestReading"
            }
            className={
              `bc-command-card ${
                commandType ===
                "RequestLatestReading"
                  ? "bc-command-selected"
                  : ""
              }`
            }
            onClick={() =>
              setCommandType(
                "RequestLatestReading",
              )
            }
          >
            <Gauge size={28} />

            <div>
              <strong>
                Request Latest Reading
              </strong>

              <p>
                Retrieve the latest reading stored
                in PostgreSQL for each meter.
              </p>
            </div>
          </button>
        </div>
      </div>

      <div className="bc-section">
        <div className="bc-section-heading">
          <h2>Select meters</h2>

          <span className="bc-selection-count">
            {selectedIds.length} /{" "}
            {MAX_SELECTED_METERS} selected
          </span>
        </div>

        <div className="bc-filters">
          <div className="bc-search">
            <Search size={18} />

            <input
              value={search}
              disabled={controlsDisabled}
              placeholder="Search meters..."
              aria-label="Search meters"
              onChange={(event) => {
                setLoading(true);

                setSearch(event.target.value);

                setZoneFilter("");
              }}
            />
          </div>

          <select
            value={zoneFilter}
            disabled={controlsDisabled}
            aria-label="Filter by zone"
            onChange={(event) =>
              setZoneFilter(event.target.value)
            }
          >
            <option value="">
              All returned zones
            </option>

            {zones.map((zone) => (
              <option
                key={zone}
                value={zone}
              >
                {zone}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="bc-button bc-secondary"
            disabled={
              controlsDisabled ||
              selectedIds.length === 0
            }
            onClick={clearSelection}
          >
            Clear selection
          </button>
        </div>

        {hiddenSelectedCount > 0 && (
          <div className="bc-info">
            {hiddenSelectedCount} selected meters
            are outside the current search or
            filter. They will also be included
            in the submission.
          </div>
        )}

        {selectionError && (
          <div
            className="bc-error"
            role="alert"
          >
            {selectionError}
          </div>
        )}

        {loading ? (
          <div className="bc-state">
            Loading meters...
          </div>
        ) : loadError ? (
          <div
            className="bc-error"
            role="alert"
          >
            {loadError}
          </div>
        ) : (
          <>
            <p className="bc-table-caption">
              Showing {visibleMeters.length} active
              meters from the current search.
            </p>

            <MeterSelectionTable
              meters={visibleMeters}
              selectedIds={selectedIds}
              disabled={controlsDisabled}
              onToggle={toggleMeter}
              onToggleAll={toggleAllVisible}
            />
          </>
        )}
      </div>

      <div className="bc-submit-bar">
        <div>
          <strong>
            {selectedIds.length} meters selected
          </strong>

          <p>
            {commandType === "PingMeter"
              ? "Ping Meter"
              : "Request Latest Reading"}
          </p>
        </div>

        <button
          type="button"
          className="bc-button bc-primary"
          disabled={
            selectedIds.length === 0 ||
            controlsDisabled ||
            loading ||
            Boolean(loadError)
          }
          onClick={reviewCommand}
        >
          Review command
        </button>
      </div>

      {pending && (
        <ConfirmBulkCommand
          commandType={pending.commandType}
          selectedCount={
            pending.meterIds.length
          }
          submitting={submitting}
          error={submissionError}
          onConfirm={() =>
            void submitCommand()
          }
          onCancel={cancelConfirmation}
        />
      )}
    </section>
  );
}
