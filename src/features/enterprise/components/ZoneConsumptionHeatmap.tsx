import {
  useCallback,
  useState,
} from "react";

import { useTranslation } from "react-i18next";

import {
  EmptyState,
  Loader,
} from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import {
  getZoneHeatmap,
} from "../services/heatmapService";

import type {
  HeatmapRange,
  HeatmapCell,
} from "../services/heatmapService";

import {
  getHeatmapLevel,
  getCurrentPeriod,
} from "../utils/heatmap";

interface HeatmapContentProps {
  range: HeatmapRange;
  year: number;
  month: number;
}

interface SelectedCell {
  zoneName: string;
  cell: HeatmapCell;
}

function HeatmapContent({
  range,
  year,
  month,
}: HeatmapContentProps) {
  const { t, i18n } = useTranslation();

  const locale =
    i18n.resolvedLanguage === "hi"
      ? "hi-IN"
      : "en-IN";

  const [selected, setSelected] =
    useState<SelectedCell | null>(null);

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getZoneHeatmap(
        range,
        year,
        month,
        signal,
      ),
    [range, year, month],
  );

  const query = useFetch(fetcher);

  const numberFormatter =
    new Intl.NumberFormat(locale, {
      maximumFractionDigits: 4,
    });

  const compactFormatter =
    new Intl.NumberFormat(locale, {
      notation: "compact",
      maximumFractionDigits: 1,
    });

  function formatUnits(
    value: number | null,
  ) {
    return value === null
      ? t("No readings")
      : `${numberFormatter.format(value)} kWh`;
  }

  function formatDate(
    date: string,
    short = false,
  ) {
    const value =
      new Date(`${date}T00:00:00Z`);

    return new Intl.DateTimeFormat(
      locale,
      {
        timeZone: "UTC",

        ...(range === "month"
          ? short
            ? {
                day: "numeric",
              }
            : {
                day: "numeric",
                month: "long",
                year: "numeric",
              }
          : short
            ? {
                month: "short",
              }
            : {
                month: "long",
                year: "numeric",
              }),
      },
    ).format(value);
  }

  if (query.loading) {
    return (
      <Loader
        message={t("Loading heatmap...")}
      />
    );
  }

  if (query.error || !query.data) {
    return (
      <EmptyState
        title={t("Unable to load heatmap")}
        description={query.error}
        action={
          <button
            type="button"
            className="heatmap-control"
            onClick={query.refresh}
          >
            {t("Retry")}
          </button>
        }
      />
    );
  }

  const data = query.data;

  if (data.zones.length === 0) {
    return (
      <EmptyState
        title={t("No zones available")}
      />
    );
  }

  const hasReadings =
    data.zones.some(
      (zone) => zone.readingCount > 0,
    );

  const topZone =
    data.zones.find(
      (zone) => zone.readingCount > 0,
    );

  return (
    <>
      <div className="heatmap-summary">

        <div className="heatmap-summary-item">
          <span>
            {t("Total consumption")}
          </span>

          <strong>
            {hasReadings
              ? formatUnits(data.totalUnits)
              : "—"}
          </strong>
        </div>

        <div className="heatmap-summary-item">
          <span>
            {t("Highest consuming zone")}
          </span>

          <strong>
            {topZone?.zoneName ?? "—"}
          </strong>

          {topZone && (
            <small>
              {formatUnits(
                topZone.totalUnits,
              )}
            </small>
          )}
        </div>

        <div className="heatmap-summary-item">
          <span>
            {t("Zones with readings")}
          </span>

          <strong>
            {
              data.zones.filter(
                (zone) =>
                  zone.readingCount > 0,
              ).length
            }
            {" / "}
            {data.zones.length}
          </strong>
        </div>

      </div>

      {!hasReadings && (
        <p className="heatmap-notice">
          {t(
            "No readings are available for this period.",
          )}
        </p>
      )}

      <div
        className="heatmap-scroll table-scroll"
        role="region"
        tabIndex={0}
        aria-label={t(
          "Zone consumption heatmap",
        )}
      >
        <table className="heatmap-table">
          <thead>
            <tr>
              <th
                scope="col"
                className="heatmap-zone-column"
              >
                {t("Zone")}
              </th>

              <th
                scope="col"
                className="heatmap-total-column"
              >
                {t("Total")} (kWh)
              </th>

              {data.buckets.map((date) => (
                <th
                  key={date}
                  scope="col"
                >
                  {formatDate(date, true)}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.zones.map((zone) => (
              <tr key={zone.zoneId}>

                <th
                  scope="row"
                  className="heatmap-zone-column"
                >
                  {zone.zoneName}
                </th>

                <td className="heatmap-total-column">
                  {zone.totalUnits === null
                    ? "—"
                    : numberFormatter.format(
                        zone.totalUnits,
                      )}
                </td>

                {zone.cells.map((cell) => {
                  const level =
                    getHeatmapLevel(
                      cell.units,
                      data.maxCellUnits,
                    );

                  const details =
                    `${zone.zoneName} · ` +
                    `${formatDate(cell.date)} · ` +
                    `${formatUnits(cell.units)} · ` +
                    `${cell.readingCount} ` +
                    t("Readings");

                  return (
                    <td key={cell.date}>
                      <button
                        type="button"
                        className={
                          `heatmap-cell ` +
                          `heatmap-level-${level}`
                        }
                        title={details}
                        aria-label={details}
                        onMouseEnter={() =>
                          setSelected({
                            zoneName:
                              zone.zoneName,
                            cell,
                          })
                        }
                        onFocus={() =>
                          setSelected({
                            zoneName:
                              zone.zoneName,
                            cell,
                          })
                        }
                        onClick={() =>
                          setSelected({
                            zoneName:
                              zone.zoneName,
                            cell,
                          })
                        }
                      >
                        {cell.units === null
                          ? "—"
                          : compactFormatter.format(
                              cell.units,
                            )}
                      </button>
                    </td>
                  );
                })}

              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="heatmap-legend">

        <span>{t("Low")}</span>

        {["1", "2", "3", "4", "5"].map(
          (level) => (
            <span
              key={level}
              className={
                `heatmap-legend-box ` +
                `heatmap-level-${level}`
              }
              aria-hidden="true"
            />
          ),
        )}

        <span>{t("High")}</span>

        <span className="heatmap-legend-separator" />

        <span
          className="heatmap-legend-box heatmap-level-zero"
        />

        <span>{t("Zero consumption")}</span>

        <span
          className="heatmap-legend-box heatmap-level-missing"
        />

        <span>{t("No readings")}</span>

      </div>

      <div className="heatmap-details">

        {selected ? (
          <>
            <strong>
              {selected.zoneName}
            </strong>

            <span>
              {formatDate(
                selected.cell.date,
              )}
            </span>

            <strong>
              {formatUnits(
                selected.cell.units,
              )}
            </strong>

            <span>
              {t("Readings")}:{" "}
              {numberFormatter.format(
                selected.cell.readingCount,
              )}
            </span>
          </>
        ) : (
          <span>
            {t(
              "Hover or select a cell to view consumption details.",
            )}
          </span>
        )}

      </div>
    </>
  );
}

export default function ZoneConsumptionHeatmap() {
  const { t, i18n } = useTranslation();

  const current = getCurrentPeriod();

  const [range, setRange] =
    useState<HeatmapRange>("month");

  const [year, setYear] =
    useState(current.year);

  const [month, setMonth] =
    useState(current.month);

  const locale =
    i18n.resolvedLanguage === "hi"
      ? "hi-IN"
      : "en-IN";

  const years = Array.from(
    {
      length: current.year - 1900 + 1,
    },
    (_, index) =>
      current.year - index,
  );

  const maxMonth =
    year === current.year
      ? current.month
      : 12;

  const months = Array.from(
    { length: maxMonth },
    (_, index) => index + 1,
  );

  function changeYear(value: number) {
    setYear(value);

    if (
      value === current.year &&
      month > current.month
    ) {
      setMonth(current.month);
    }
  }

  function monthLabel(value: number) {
    return new Intl.DateTimeFormat(
      locale,
      {
        month: "long",
        timeZone: "UTC",
      },
    ).format(
      new Date(
        Date.UTC(2026, value - 1, 1),
      ),
    );
  }

  return (
    <section className="enterprise-panel zone-heatmap">

      <div className="heatmap-header">

        <div>
          <h2>
            {t("Zone consumption heatmap")}
          </h2>

          <p>
            {t(
              "Compare electricity consumption across zones.",
            )}
          </p>
        </div>

        <div className="heatmap-controls">

          <div
            className="heatmap-range"
            role="group"
            aria-label={t("Chart time range")}
          >
            <button
              type="button"
              aria-pressed={range === "month"}
              className={
                range === "month"
                  ? "heatmap-range-active"
                  : ""
              }
              onClick={() =>
                setRange("month")
              }
            >
              {t("Month")}
            </button>

            <button
              type="button"
              aria-pressed={range === "year"}
              className={
                range === "year"
                  ? "heatmap-range-active"
                  : ""
              }
              onClick={() =>
                setRange("year")
              }
            >
              {t("Year")}
            </button>
          </div>

          <select
            className="heatmap-control"
            aria-label={t("Year")}
            value={year}
            onChange={(event) =>
              changeYear(
                Number(event.target.value),
              )
            }
          >
            {years.map((value) => (
              <option
                key={value}
                value={value}
              >
                {value}
              </option>
            ))}
          </select>

          {range === "month" && (
            <select
              className="heatmap-control"
              aria-label={t("Month")}
              value={month}
              onChange={(event) =>
                setMonth(
                  Number(event.target.value),
                )
              }
            >
              {months.map((value) => (
                <option
                  key={value}
                  value={value}
                >
                  {monthLabel(value)}
                </option>
              ))}
            </select>
          )}

        </div>

      </div>

      <HeatmapContent
        key={`${range}-${year}-${month}`}
        range={range}
        year={year}
        month={month}
      />

    </section>
  );
}