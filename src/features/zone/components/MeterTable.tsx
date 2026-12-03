import { DataTable, StatusBadge } from "../../../shared/components";
import type { Meter } from "../../../shared/types/models";
import type { Column, RowAction } from "../../../shared/types/table";
import { formatUnits } from "../../../shared/utils/format";
import type { SortState } from "../../../shared/types/table";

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
  onEdit?: (meter: Meter) => void;
  onStatusChange?: (meter: Meter) => void;
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
}

export default function MeterTable({
  data,
  loading,
  error,
  page,
  pageSize,
  totalItems,
  showZone,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onStatusChange,
  sort,
  onSortChange,
}: MeterTableProps) {
  const columns: Column<Meter>[] = [
    {
      id: "id",
      header: "Meter ID",
      accessor: "id",
      sortable: true,
    },
    {
      id: "ownerName",
      header: "Owner",
      accessor: "ownerName",
      sortable: true,
    },
    {
      id: "status",
      header: "Status",
      sortable: true,
      sortKey: "status",
      render: (meter) => <StatusBadge status={meter.status} />,
    },
    {
      id: "lastReading",
      header: "Last reading",
      sortable: true,
      sortKey: "lastReading",
      align: "right",
      render: (meter) => formatUnits(meter.lastReading),
    },
  ];

  if (showZone) {
    columns.splice(2, 0, {
      id: "zone",
      header: "Zone",
      accessor: "zoneName",
      sortable: true,
    });
  }

  const actions: RowAction<Meter>[] = [
    { label: "View details", onClick: onView },
  ];
  if (onEdit) actions.push({ label: "Edit", onClick: onEdit });
  if (onStatusChange)
    actions.push(
      {
        label: "Deactivate",
        danger: true,
        hidden: (meter) => meter.status !== "Active",
        onClick: onStatusChange,
      },
      {
        label: "Activate",
        hidden: (meter) => meter.status === "Active",
        onClick: onStatusChange,
      },
    );

  return (
    <DataTable<Meter>
      data={data}
      columns={columns}
      actions={actions}
      getRowId={(meter) => meter.id}
      loading={loading}
      error={error}
      page={page}
      pageSize={pageSize}
      totalItems={totalItems}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      sort={sort}
      onSortChange={onSortChange}
    />
  );
}
