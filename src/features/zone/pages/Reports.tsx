import { useCallback, useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import {
  PageHeader,
  Button,
  Input,
  ChartCard,
  StatCard,
  EmptyState,
} from "../../../shared/components";

import ConsumptionTrend from "../../../shared/components/ConsumptionTrend";

import DocumentDownloadButton from "../../../shared/components/DocumentDownloadButton";

import { useFetch } from "../../../shared/hooks/useFetch";

import { useToast } from "../../../shared/toast/useToast";

import { getApiError } from "../../../services/apiError";

import {
  generateReport,
  downloadConsumptionReport,
} from "../../../shared/services/reportService";

import type { ConsumptionReport } from "../../../shared/services/reportService";

import { useZoneId } from "../hooks/useZoneId";
import { usePermissions } from "../../../shared/permissions/usePermissions";
import { PERMISSIONS } from "../../../shared/permissions/permissions";

import { getZoneMeterOptions } from "../services/zoneService";

import "../zone.css";

function dateInIndia(offset = 0) {
  return new Date(Date.now() + 330 * 60000 + offset * 86400000)
    .toISOString()
    .slice(0, 10);
}

export default function Reports() {
  const { can } = usePermissions();
  const canGenerateReports = can(PERMISSIONS.REPORTS_GENERATE);
  const canExportReports =
    canGenerateReports && can(PERMISSIONS.REPORTS_EXPORT);
  const { zoneId } = useZoneId();

  const { showToast } = useToast();

  const [from, setFrom] = useState(() => dateInIndia(-29));

  const [to, setTo] = useState(() => dateInIndia());

  const [meterIds, setMeterIds] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);

  const [report, setReport] = useState<ConsumptionReport | null>(null);

  const meterFetcher = useCallback(
    (signal: AbortSignal) => getZoneMeterOptions(zoneId, signal),
    [zoneId],
  );

  const meters = useFetch(meterFetcher, Boolean(zoneId));

  async function handleGenerate() {
    if (!canGenerateReports) return;
    if (loading) return;

    if (!from || !to || from > to) {
      showToast("Select a valid date range.", "error");

      return;
    }

    if (meterIds.length > 100) {
      showToast("Select a maximum of 100 meters.", "error");

      return;
    }

    setLoading(true);
    setReport(null);

    try {
      const result = await generateReport({
        from,
        to,
        meterIds,
      });

      setReport(result);

      showToast("Report generated successfully.", "success");
    } catch (error) {
      showToast(getApiError(error, "Unable to generate report."), "error");
    } finally {
      setLoading(false);
    }
  }

  const points = report?.days ?? [];

  const total = report?.totalConsumption ?? 0;

  const average = points.length ? total / points.length : 0;

  const maximum = points.length ? Math.max(...points.map((x) => x.units)) : 0;

  async function exportReport(format: "csv" | "pdf") {
    if (!report || !canExportReports) return;

    await downloadConsumptionReport(
      {
        from: report.from,
        to: report.to,
        meterIds: report.meterIds,
      },
      format,
    );
  }

  return (
    <div className="zone-page">
      <PageHeader
        title="Zone Reports"
        subtitle="Generate electricity consumption reports from actual meter readings."
        actions={
          <div className="table-actions">
            <DocumentDownloadButton
              label="Export CSV"
              disabled={!report || loading || !canExportReports}
              download={() => exportReport("csv")}
            />

            <DocumentDownloadButton
              label="Download PDF"
              disabled={!report || loading || !canExportReports}
              download={() => exportReport("pdf")}
            />

            <Button
              loading={loading}
              disabled={
                !zoneId ||
                meters.loading ||
                Boolean(meters.error) ||
                !canGenerateReports
              }
              onClick={() => void handleGenerate()}
            >
              Generate report
            </Button>
          </div>
        }
      />

      <section className="zone-panel">
        <div className="zone-filters">
          <Input
            label="Start date"
            type="date"
            value={from}
            max={to}
            disabled={loading}
            onChange={(event) => {
              setFrom(event.target.value);
              setReport(null);
            }}
          />

          <Input
            label="End date"
            type="date"
            value={to}
            min={from}
            max={dateInIndia()}
            disabled={loading}
            onChange={(event) => {
              setTo(event.target.value);
              setReport(null);
            }}
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="report-meters">
            Select meters
          </label>

          <select
            id="report-meters"
            className="form-input"
            multiple
            size={6}
            value={meterIds}
            disabled={loading || meters.loading}
            onChange={(event) => {
              setMeterIds(
                Array.from(
                  event.currentTarget.selectedOptions,
                  (option) => option.value,
                ),
              );

              setReport(null);
            }}
          >
            {(meters.data ?? []).map((meter) => (
              <option key={meter.id} value={meter.id}>
                {meter.id} — {meter.ownerName}
              </option>
            ))}
          </select>

          <p className="zone-muted">
            Hold Ctrl to select multiple meters. No selection means all zone
            meters.
          </p>

          {meters.error && (
            <p className="form-error">Unable to load meter options.</p>
          )}

          <Button
            variant="secondary"
            disabled={loading}
            onClick={() => {
              setMeterIds([]);
              setReport(null);
            }}
          >
            Use all meters
          </Button>

          <p>
            {meterIds.length
              ? `${meterIds.length} meters selected`
              : "All zone meters selected"}
          </p>
        </div>
      </section>

      {!report ? (
        <EmptyState
          title={
            loading ? "Generating report..." : "Generate a consumption report"
          }
          description="Select the dates and meters, then click Generate report."
        />
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              label="Total consumption"
              value={`${total.toFixed(2)} kWh`}
            />

            <StatCard
              label="Average per recorded day"
              value={`${average.toFixed(2)} kWh`}
            />

            <StatCard
              label="Peak daily consumption"
              value={`${maximum.toFixed(2)} kWh`}
            />

            <StatCard label="Meters included" value={report.meterCount} />
          </div>

          <ChartCard
            title="Daily consumption trend"
            subtitle={report.from + " to " + report.to + " (IST)"}
            empty={!points.length}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={points}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-chart-grid)"
                />

                <XAxis dataKey="date" tick={{ fontSize: 12 }} />

                <YAxis unit=" kWh" width="auto" />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="units"
                  name="Consumption"
                  unit=" kWh"
                  stroke="var(--color-chart-primary)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ConsumptionTrend
            title="Selected meters — period analysis"
            zoneId={zoneId}
            meterIds={report.meterIds}
            date={report.to}
          />

          <section className="zone-panel">
            <h2>Consumption summary</h2>

            <div className="table-scroll" role="region" aria-label="Consumption summary records" tabIndex={0}>
              <table className="zone-summary-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Consumption</th>
                    <th>Hourly readings</th>
                  </tr>
                </thead>

                <tbody>
                  {points.map((point) => (
                    <tr key={point.date}>
                      <td>{point.date}</td>

                      <td>{point.units.toFixed(2)} kWh</td>

                      <td>{point.readingCount}</td>
                    </tr>
                  ))}
                </tbody>

                <tfoot>
                  <tr>
                    <th>Total</th>

                    <th>{total.toFixed(2)} kWh</th>

                    <th>
                      {points.reduce((sum, point) => sum + point.readingCount, 0)}
                    </th>
                  </tr>
                </tfoot>
              </table>
            </div>

            {!points.length && (
              <p>
                No readings are available for the selected dates and meters.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
