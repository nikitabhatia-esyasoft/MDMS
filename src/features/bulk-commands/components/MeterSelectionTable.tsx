import type {
  LiveMeterOption,
} from "../../live-readings/types/liveMonitoring";

interface Props {
  meters: LiveMeterOption[];

  selectedIds: string[];

  disabled: boolean;

  onToggle: (meterId: string) => void;

  onToggleAll: () => void;
}

export default function MeterSelectionTable({
  meters,
  selectedIds,
  disabled,
  onToggle,
  onToggleAll,
}: Props) {
  const selectedSet = new Set(selectedIds);

  const allSelected =
    meters.length > 0 &&
    meters.every((meter) =>
      selectedSet.has(meter.id),
    );

  const someSelected =
    meters.some((meter) =>
      selectedSet.has(meter.id),
    );

  return (
    <div className="bc-table-wrapper">
      <table className="bc-table">
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={allSelected}
                ref={(element) => {
                  if (element) {
                    element.indeterminate =
                      someSelected && !allSelected;
                  }
                }}
                disabled={
                  disabled || meters.length === 0
                }
                onChange={onToggleAll}
                aria-label="Select all visible meters"
              />
            </th>

            <th>Meter number</th>

            <th>Zone ID</th>

            <th>Tariff category</th>

            <th>Last reading</th>

            <th>Last reported</th>

            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {meters.map((meter) => (
            <tr
              key={meter.id}
              className={
                selectedSet.has(meter.id)
                  ? "bc-selected-row"
                  : ""
              }
            >
              <td>
                <input
                  type="checkbox"
                  checked={
                    selectedSet.has(meter.id)
                  }
                  disabled={disabled}
                  onChange={() =>
                    onToggle(meter.id)
                  }
                  aria-label={
                    `Select ${meter.meterNumber}`
                  }
                />
              </td>

              <td>
                <strong>
                  {meter.meterNumber}
                </strong>
              </td>

              <td>
                <span
                  className="bc-zone-id"
                  title={meter.zoneId}
                >
                  {meter.zoneId}
                </span>
              </td>

              <td>{meter.tariffCategory}</td>

              <td>
                {meter.lastReading.toLocaleString(
                  "en-IN",
                  {
                    maximumFractionDigits: 4,
                  },
                )}{" "}
                kWh
              </td>

              <td>
                {meter.lastReadingAt
                  ? new Date(
                      meter.lastReadingAt,
                    ).toLocaleString()
                  : "No reading"}
              </td>

              <td>
                <span className="bc-active-badge">
                  Active
                </span>
              </td>
            </tr>
          ))}

          {meters.length === 0 && (
            <tr>
              <td
                colSpan={7}
                className="bc-empty"
              >
                No eligible meters found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
