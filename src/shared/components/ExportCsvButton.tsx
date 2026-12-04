import { useState } from "react";

import { Download } from "lucide-react";

import Button from "./Button";

import { useToast } from "../toast/useToast";

import { getApiError } from "../../services/apiError";

import type { ListQuery } from "../types/api";
import type { ExportResource } from "../services/exportService";
import { downloadCsv } from "../services/exportService";

interface Props {
  resource: ExportResource;
  query: ListQuery;
  disabled?: boolean;
}

export default function ExportCsvButton({
  resource,
  query,
  disabled,
}: Props) {
  const [loading, setLoading] =
    useState(false);

  const { showToast } = useToast();

  async function handleExport() {
    if (loading || disabled) return;

    setLoading(true);

    try {
      await downloadCsv(resource, query);

      showToast(
        "CSV export downloaded.",
        "success",
      );
    } catch (error) {
      showToast(
        getApiError(
          error,
          "Unable to export CSV.",
        ),
        "error",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="secondary"
      icon={<Download size={18} />}
      loading={loading}
      disabled={disabled}
      onClick={() => void handleExport()}
    >
      Export CSV
    </Button>
  );
}