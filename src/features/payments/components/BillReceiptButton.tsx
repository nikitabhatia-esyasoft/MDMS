import { useCallback } from "react";

import DocumentDownloadButton from "../../../shared/components/DocumentDownloadButton";

import { downloadBillReceipt } from "../../../shared/services/reportService";

import { useFetch } from "../../../shared/hooks/useFetch";

import { getBillReceiptAvailability } from "../services/paymentHistoryService";

interface Props {
  billId: string;
}

export default function BillReceiptButton({ billId }: Props) {
  const fetcher = useCallback(
    (signal: AbortSignal) => getBillReceiptAvailability(billId, signal),
    [billId],
  );

  const query = useFetch(fetcher, Boolean(billId));

  if (query.loading || query.error || !query.data?.available) {
    return null;
  }

  return (
    <DocumentDownloadButton
      label="Payment receipt"
      download={() => downloadBillReceipt(billId)}
    />
  );
}
