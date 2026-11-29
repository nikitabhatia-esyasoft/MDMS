import { DataTable, StatusBadge, Button } from "../../../shared/components";

import { formatUnits } from "../../../shared/utils/format";

import type { Meter } from "../types/zone";

interface MeterTableProps {
  data: Meter[];
  loading: boolean;
  error?: string;
  page: number;
  pageSize: number;
  totalItems: number;
  showZone?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onView: (meter: Meter) => void;
  onEdit: (meter: Meter) => void;
  onStatusChange: (meter: Meter) => void;
}

export default function MeterTable({
  data,
  loading,
  error,
  page,
  pageSize,
  totalItems,
  showZone = false,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onStatusChange,
}: MeterTableProps) {
  const columns = [
    {
      id: "id",
      accessor: "id" as const,
      header: "Meter ID",
    },
    {
      id: "ownerName",
      accessor: "ownerName" as const,
      header: "Owner",
    },

    ...(showZone
      ? [
          {
            id: "zoneId",
            accessor: "zoneId" as const,
            header: "Zone",
          },
        ]
      : []),

    {
      id: "status",
      accessor: "status" as const,
      header: "Status",
      render: (meter: Meter) => <StatusBadge status={meter.status} />,
    },
    {
      id: "lastReading",
      accessor: "lastReading" as const,
      header: "Last reading",
      render: (meter: Meter) => formatUnits(meter.lastReading),
    },
    {
      id: "actions",
      header: "Actions",
      render: (meter: Meter) => (
        <div className="table-actions">
          <Button size="sm" variant="secondary" onClick={() => onView(meter)}>
            View
          </Button>

          <Button size="sm" variant="ghost" onClick={() => onEdit(meter)}>
            Edit
          </Button>

          <Button
            size="sm"
            variant={meter.status === "Active" ? "danger" : "secondary"}
            onClick={() => onStatusChange(meter)}
          >
            {meter.status === "Active" ? "Deactivate" : "Activate"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DataTable<Meter>
      data={data}
      columns={columns}
      getRowId={(meter) => meter.id}
      loading={loading}
      error={error}
      page={page}
      pageSize={pageSize}
      totalItems={totalItems}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
    />
  );
}
