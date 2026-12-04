import { useState } from "react";

import { Download } from "lucide-react";

import Button from "./Button";

import { useToast } from "../toast/useToast";

import { getApiError } from "../../services/apiError";

interface Props {
  label: string;
  download: () => Promise<void>;
  disabled?: boolean;
}

export default function DocumentDownloadButton({
  label,
  download,
  disabled,
}: Props) {
  const [loading, setLoading] = useState(false);

  const { showToast } = useToast();

  async function handleDownload() {
    if (loading || disabled) return;

    setLoading(true);

    try {
      await download();

      showToast("Document downloaded successfully.", "success");
    } catch (error) {
      showToast(getApiError(error, "Unable to download document."), "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="secondary"
      icon={<Download size={16} />}
      disabled={disabled}
      loading={loading}
      onClick={() => void handleDownload()}
    >
      {label}
    </Button>
  );
}
