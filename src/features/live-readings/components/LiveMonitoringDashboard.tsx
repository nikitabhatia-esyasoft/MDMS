import { useEffect, useState } from "react";

import { Activity, RefreshCw, Radio, Zap } from "lucide-react";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useAuth } from "../../auth/context/useAuth";

import { getAccessToken } from "../../auth/utils/sessionStorage";

import { formatDateTime } from "../../../shared/utils/format";

import { getLiveMeterOptions } from "../services/liveMonitoringService";

import { useLiveMonitoring } from "../hooks/useLiveMonitoring";

import type { LiveMeterOption } from "../types/liveMonitoring";

import "../live-readings.css";

const STATUS_LABELS = {
  live: "Live",

  polling: "Polling fallback",

  connecting: "Connecting",

  stale: "Stale data",

  inactive: "Inactive meter",

  waiting: "Waiting for readings",

  offline: "Offline",
};

function MonitoringContent() {
  const [meters, setMeters] = useState<LiveMeterOption[]>([]);

  const [selectedMeterId, setSelectedMeterId] = useState("");

  const [windowMinutes, setWindowMinutes] = useState(15);

  const [meterLoading, setMeterLoading] = useState(true);

  const [meterError, setMeterError] = useState<string | null>(null);

  const [meterSearch, setMeterSearch] = useState("");

  const [appliedSearch, setAppliedSearch] = useState("");

  const [chartType, setChartType] = useState<"consumption" | "power">(
    "consumption",
  );

  const [meterRefresh, setMeterRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    let disposed = false;

    const token = getAccessToken();

    getLiveMeterOptions(appliedSearch, controller.signal)
      .then((result) => {
        if (disposed || getAccessToken() !== token) {
          return;
        }

        setMeters(result);

        setSelectedMeterId((previous) =>
          result.some((meter) => meter.id === previous)
            ? previous
            : (result[0]?.id ?? ""),
        );

        setMeterError(null);
      })
      .catch(() => {
        if (disposed || controller.signal.aborted) {
          return;
        }

        setMeterError("Unable to load meter options.");

        setMeters([]);

        setSelectedMeterId("");
      })
      .finally(() => {
        if (!disposed) {
          setMeterLoading(false);
        }
      });

    return () => {
      disposed = true;

      controller.abort();
    };
  }, [appliedSearch, meterRefresh]);

  const monitoring = useLiveMonitoring(selectedMeterId, windowMinutes);

  const selectedMeter =
    monitoring.meter ??
    meters.find((meter) => meter.id === selectedMeterId) ??
    null;

  const chartData = monitoring.readings.map((reading) => ({
    timestamp: Date.parse(reading.timestamp),

    consumptionKwh: reading.consumptionKwh,

    powerKw: reading.powerKw,

    cumulativeReading: reading.cumulativeReading,
  }));

  const latestPower = monitoring.latestReading?.powerKw ?? null;

  const cumulativeReading =
    monitoring.latestReading?.cumulativeReading ??
    selectedMeter?.lastReading ??
    null;

  const hasPowerData = chartData.some((point) => point.powerKw !== null);

  function refreshAll() {
    setMeterLoading(true);

    setMeterRefresh((previous) => previous + 1);

    monitoring.refresh();
  }

  return (
    <section
      className="mdms-monitoring-panel"
      aria-label="Live electricity monitoring"
    >
      <div className="mdms-monitoring-header">
        <div>
          <h2>
            <Activity size={21} />
            Live Electricity Monitoring
          </h2>

          <p>Monitor recent smart meter readings in real time.</p>
        </div>

        <div className="mdms-monitoring-actions">
          <span
            className={
              "mdms-monitoring-status " +
              `mdms-monitoring-status--${monitoring.status}`
            }
            role="status"
          >
            <Radio size={14} />

            {STATUS_LABELS[monitoring.status]}
          </span>

          <button
            type="button"
            className="mdms-monitoring-button"
            onClick={refreshAll}
            aria-label="Refresh meter readings"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      <div className="mdms-monitoring-controls">
        <form
          className="mdms-monitoring-search"
          onSubmit={(event) => {
            event.preventDefault();

            setMeterLoading(true);

            setAppliedSearch(meterSearch.trim());

            setMeterRefresh((previous) => previous + 1);
          }}
        >
          <label htmlFor="live-meter-search">Find meter</label>

          <div>
            <input
              id="live-meter-search"
              value={meterSearch}
              maxLength={100}
              placeholder="Meter number"
              onChange={(event) => setMeterSearch(event.target.value)}
            />

            <button type="submit">Search</button>
          </div>
        </form>

        <div>
          <label htmlFor="live-meter-select">Select meter</label>

          <select
            id="live-meter-select"
            value={selectedMeterId}
            disabled={meterLoading || meters.length === 0}
            onChange={(event) => setSelectedMeterId(event.target.value)}
          >
            {meters.length === 0 && (
              <option value="">No meters available</option>
            )}

            {meters.map((meter) => (
              <option key={meter.id} value={meter.id}>
                {meter.meterNumber}
                {" - "}
                {meter.tariffCategory}
                {!meter.isActive ? " (Inactive)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="live-window">Time window</label>

          <select
            id="live-window"
            value={windowMinutes}
            onChange={(event) => setWindowMinutes(Number(event.target.value))}
          >
            <option value={5}>Last 5 minutes</option>

            <option value={15}>Last 15 minutes</option>

            <option value={30}>Last 30 minutes</option>
          </select>
        </div>
      </div>

      {meterLoading && <p>Loading available meters...</p>}

      {meterError && (
        <p className="mdms-monitoring-error" role="alert">
          {meterError}
        </p>
      )}

      {monitoring.error && (
        <p className="mdms-monitoring-error" role="alert">
          {monitoring.error}
        </p>
      )}

      {selectedMeterId && (
        <>
          <div className="mdms-monitoring-stats">
            <div>
              <span>Latest power demand</span>

              <strong>
                {latestPower === null ? "—" : `${latestPower.toFixed(3)} kW`}
              </strong>

              <small>From latest live reading</small>
            </div>

            <div>
              <span>Recent consumption</span>

              <strong>{monitoring.recentConsumption.toFixed(4)} kWh</strong>

              <small>Sum of displayed readings</small>
            </div>

            <div>
              <span>Cumulative reading</span>

              <strong>
                {cumulativeReading === null
                  ? "—"
                  : cumulativeReading.toFixed(4)}
              </strong>

              <small>kWh</small>
            </div>

            <div>
              <span>Latest meter reading</span>

              <strong>{formatDateTime(monitoring.lastReadingAt, { timeOnly: true })}</strong>

              <small>
                {monitoring.readings.length}
                {" chart points"}
              </small>
            </div>
          </div>

          {monitoring.latestReading?.isSpike === true && (
            <div className="mdms-monitoring-spike">
              <Zap size={16} />
              Latest reading contains a simulated consumption spike.
            </div>
          )}

          <div className="mdms-monitoring-chart-header">
            <h3>
              {chartType === "power"
                ? "Live power demand"
                : "Interval electricity consumption"}
            </h3>

            <div className="mdms-monitoring-tabs">
              <button
                type="button"
                aria-pressed={chartType === "consumption"}
                onClick={() => setChartType("consumption")}
              >
                Consumption
              </button>

              <button
                type="button"
                aria-pressed={chartType === "power"}
                onClick={() => setChartType("power")}
              >
                Power
              </button>
            </div>
          </div>

          {monitoring.loading ? (
            <div className="mdms-monitoring-empty">
              Loading recent readings...
            </div>
          ) : chartData.length === 0 ? (
            <div className="mdms-monitoring-empty">
              No readings are available for this time window.
            </div>
          ) : chartType === "power" && !hasPowerData ? (
            <div className="mdms-monitoring-empty">
              Waiting for live power readings. Historical power values are not
              stored in the database.
            </div>
          ) : (
            <div className="mdms-monitoring-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--color-chart-grid)"
                  />

                  <XAxis
                    dataKey="timestamp"
                    type="number"
                    scale="time"
                    domain={["dataMin", "dataMax"]}
                    tickFormatter={(value) =>
                      formatDateTime(Number(value), { timeOnly: true })
                    }
                    minTickGap={35}
                    tick={{
                      fontSize: 11,
                      fill: "var(--color-text-secondary)",
                    }}
                  />

                  <YAxis
                    width={75}
                    domain={[0, "auto"]}
                    unit={chartType === "power" ? " kW" : " kWh"}
                    tick={{
                      fontSize: 11,
                      fill: "var(--color-text-secondary)",
                    }}
                  />

                  <Tooltip
                    labelFormatter={(value) =>
                      formatDateTime(Number(value))
                    }
                    contentStyle={{
                      backgroundColor: "var(--color-surface)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-text)",
                    }}
                    labelStyle={{ color: "var(--color-text)" }}
                  />

                  <Line
                    type="linear"
                    dataKey={
                      chartType === "power" ? "powerKw" : "consumptionKwh"
                    }
                    name={
                      chartType === "power" ? "Power (kW)" : "Consumption (kWh)"
                    }
                    stroke={
                      chartType === "power"
                        ? "var(--color-chart-secondary)"
                        : "var(--color-chart-primary)"
                    }
                    strokeWidth={2}
                    dot={chartData.length === 1}
                    activeDot={{ r: 4 }}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="mdms-monitoring-footer">
            <span>Last REST sync: {formatDateTime(monitoring.lastSyncedAt, { timeOnly: true })}</span>

            <span>SignalR: {monitoring.connectionStatus}</span>

            <span>Automatic synchronization: 10 seconds</span>
          </div>

          <p className="mdms-monitoring-note">
            Live simulator readings are synthetic demonstration data. Historical
            readings may not contain power or spike metadata. Charts are limited
            to 120 points.
          </p>
        </>
      )}

      {!meterLoading && !meterError && meters.length === 0 && (
        <div className="mdms-monitoring-empty">
          No accessible meters were found.
        </div>
      )}
    </section>
  );
}

export default function LiveMonitoringDashboard() {
  const { session } = useAuth();

  const token = getAccessToken();

  if (!session || !token) {
    return null;
  }

  return <MonitoringContent key={token} />;
}
