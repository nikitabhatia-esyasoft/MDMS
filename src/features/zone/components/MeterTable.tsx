import type { ReactNode } from "react";
import { useState } from "react";

import {
  Button,
  ConfirmDialog,
  DataTable,
  StatusBadge,
} from "../../../shared/components";

import { useToast } from "../../../shared/toast/useToast";

import { getApiError } from "../../../services/apiError";

import { bulkDeactivateMeters } from "../../../shared/services/bulkMeterService";

import type { Meter } from "../../../shared/types/models";

import type { Column, RowAction, SortState } from "../../../shared/types/table";

import { formatUnits } from "../../../shared/utils/format";
import { usePermissions } from "../../../shared/permissions/usePermissions";
import { PERMISSIONS } from "../../../shared/permissions/permissions";

interface MeterTableProps {
  data: Meter[];
  loading: boolean;
  error?: string;

  page: number;
  pageSize: number;
  totalItems: number;

  showZone?: boolean;

  sort?: SortState;
  onSortChange?: (sort: SortState) => void;

  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;

  onView: (meter: Meter) => void;
  onEdit?: (meter: Meter) => void;
  onStatusChange?: (meter: Meter) => void;

  onBulkDeactivated?: () => void;
  filters?: ReactNode;
  selectionScope: string;
  toolbarActions?: ReactNode;
}

export default function MeterTable({
  data,
  loading,
  error,
  page,
  pageSize,
  totalItems,
  showZone,
  sort,
  onSortChange,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onStatusChange,
  onBulkDeactivated,
  filters,
  selectionScope,
  toolbarActions,
}: MeterTableProps) {
  const { showToast } = useToast();

  const {can} = usePermissions();

  const [selection, setSelection] = useState({ scope: selectionScope, ids: [] as string[] });

  const [confirmIds, setConfirmIds] = useState<string[]>([]);

  const [saving, setSaving] = useState(false);

  if (selection.scope !== selectionScope) {
    setSelection({ scope: selectionScope, ids: [] });
    setConfirmIds([]);
  }

  function setSelectedIds(ids: string[]) {
    setSelection({ scope: selectionScope, ids });
  }

  const currentIds = selection.ids.filter((id) =>
    data.some((meter) => meter.id === id),
  );

  const activeCount = data.filter(
    (meter) => currentIds.includes(meter.id) && meter.status === "Active",
  ).length;

  async function handleBulkDeactivate() {
    if (saving || confirmIds.length === 0) {
      return;
    }

    setSaving(true);

    try {
      const result = await bulkDeactivateMeters(confirmIds);

      showToast(
        `${result.deactivated} meters deactivated. ` +
          `${result.alreadyInactive} already inactive.`,
        "success",
      );

      setSelectedIds([]);
      setConfirmIds([]);

      onBulkDeactivated?.();
    } catch (error) {
      showToast(getApiError(error, "Unable to deactivate meters."), "error");
    } finally {
      setSaving(false);
    }
  }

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
      sortKey: "zoneName",
      sortable: true,
    });
  }

  const actions: RowAction<Meter>[] = [
    {
      label: "View details",
      onClick: onView,
    },
  ];

  if (onEdit && can(PERMISSIONS.METERS_UPDATE)) {
    actions.push({
      label: "Edit",
      onClick: onEdit,
    });
  }

  if (onStatusChange && can(PERMISSIONS.METERS_DEACTIVATE)) {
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
  }

  return (
    <>
      <DataTable<Meter>
        toolbar={(filters || toolbarActions || onBulkDeactivated) && (
          <div className="meter-table-toolbar">
            {filters}
            <div className="meter-table-actions">
              {toolbarActions}
              {onBulkDeactivated && (
                <>
                  <Button
                    variant="danger"
                    disabled={activeCount === 0 || loading || Boolean(error) || saving}
                    onClick={() => setConfirmIds([...currentIds])}
                  >
                    Deactivate selected ({activeCount})
                  </Button>

                  {currentIds.length > 0 && (
                    <Button
                      variant="ghost"
                      disabled={saving}
                      onClick={() => setSelectedIds([])}
                    >
                      Clear selection
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
        data={data}
        columns={columns}
        actions={actions}
        getRowId={(meter) => meter.id}
        loading={loading}
        error={error}
        page={page}
        pageSize={pageSize}
        totalItems={totalItems}
        sort={sort}
        onSortChange={onSortChange}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        selectable={Boolean(onBulkDeactivated)}
        selectedIds={currentIds}
        onSelectionChange={(ids) => {
          if (!saving) {
            setSelectedIds(ids);
          }
        }}
      />

      <ConfirmDialog
        open={confirmIds.length > 0}
        title="Deactivate selected meters"
        message={
          `Deactivate the active meters among ` +
          `${confirmIds.length} selected records? ` +
          `Already inactive meters will be skipped. ` +
          `Historical readings and bills will be preserved.`
        }
        confirmLabel="Deactivate meters"
        danger
        loading={saving}
        onCancel={() => {
          if (!saving) {
            setConfirmIds([]);
          }
        }}
        onConfirm={() => void handleBulkDeactivate()}
      />
    </>
  );
}
