import {
  useCallback,
  useState,
} from "react";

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
  Select,
  Button,
  ChartCard,
  StatCard,
  EmptyState,
  Loader,
} from "../../../shared/components";

import { useFetch } from
  "../../../shared/hooks/useFetch";

import { useZoneId } from
  "../hooks/useZoneId";

import {
  getZoneMeterOptions,
  getZoneConsumption,
} from "../services/zoneService";

import "../zone.css";

export default function Reports() {
  const zone = useZoneId();

  const zoneId = zone.zoneId;

  const [meterId, setMeterId] =
    useState("");

  const [range, setRange] =
    useState<"week" | "month">("month");

  const meterFetcher = useCallback(
    (signal: AbortSignal) =>
      getZoneMeterOptions(zoneId, signal),
    [zoneId]
  );

  const meters = useFetch(
    meterFetcher,
    Boolean(zoneId)
  );

  const reportFetcher = useCallback(
    (signal: AbortSignal) =>
      getZoneConsumption(
        zoneId,
        range,
        meterId || undefined,
        signal
      ),
    [zoneId, range, meterId]
  );

  const report = useFetch(
    reportFetcher,
    Boolean(zoneId)
  );

  const points = report.data ?? [];

  const total = points.reduce(
    (sum, point) => sum + point.units,
    0
  );

  const average = points.length
    ? total / points.length
    : 0;

  const maximum = points.length
    ? Math.max(
        ...points.map(point => point.units)
      )
    : 0;

  return (
    <div className="zone-page">

      <PageHeader
        title="Zone Reports"
        subtitle="Analyse electricity consumption trends."
        actions={
          <Button
            onClick={report.refresh}
            disabled={report.loading || !zoneId}
          >
            Generate report
          </Button>
        }
      />

      <section className="zone-panel">

        <div className="zone-filters">

          <Select
            label="Meter"
            value={meterId}
            options={[
              {
                label: "All meters",
                value: "",
              },
              ...(meters.data ?? []).map(meter => ({
                label: meter.id,
                value: meter.id,
              })),
            ]}
            onChange={event =>
              setMeterId(event.target.value)
            }
          />

          <Select
            label="Time range"
            value={range}
            options={[
              { label: "Week", value: "week" },
              { label: "Month", value: "month" },
            ]}
            onChange={event =>
              setRange(
                event.target.value as
                  "week" | "month"
              )
            }
          />

        </div>

      </section>

      {zone.loading || report.loading ? (
        <Loader message="Generating report..." />
      ) : zone.error || report.error || !zoneId ? (
        <EmptyState
          title="Unable to generate report"
          description={zone.error || report.error || "No zone assigned."}
        />
      ) : !points.length ? (
        <EmptyState
          title="No consumption data"
        />
      ) : (
        <>

          <div className="stats-grid">

            <StatCard
              label="Total consumption"
              value={`${total.toFixed(1)} kWh`}
            />

            <StatCard
              label={range === "week" ? "Average per day" : "Average per week"}
              value={`${average.toFixed(1)} kWh`}
            />

            <StatCard
              label="Peak consumption"
              value={`${maximum.toFixed(1)} kWh`}
            />

          </div>

          <ChartCard title="Usage trend">

            <ResponsiveContainer
              width="100%"
              height={300}
            >
              <LineChart data={points} margin={{ top: 12, right: 12 }}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-chart-grid)"
                />

                <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="var(--color-text-muted)" />

                <YAxis width="auto" unit=" kWh" tick={{ fontSize: 12 }} stroke="var(--color-text-muted)" />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="units"
                  name="Consumption"
                  unit=" kWh"
                  stroke="var(--color-chart-primary)"
                  strokeWidth={2}
                />

              </LineChart>
            </ResponsiveContainer>

          </ChartCard>

          <section className="zone-panel">

            <h2>Consumption summary</h2>

            <table className="zone-summary-table">

              <thead>
                <tr>
                  <th>Period</th>
                  <th>Consumption</th>
                </tr>
              </thead>

              <tbody>
                {points.map((point, index) => (
                  <tr key={`${point.label}-${index}`}>
                    <td>{point.label}</td>
                    <td>
                      {point.units.toFixed(1)} kWh
                    </td>
                  </tr>
                ))}
              </tbody>

              <tfoot>
                <tr>
                  <th>Total</th>
                  <th>{total.toFixed(1)} kWh</th>
                </tr>
              </tfoot>

            </table>

          </section>

        </>
      )}

    </div>
  );
}