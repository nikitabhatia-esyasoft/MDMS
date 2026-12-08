import { useCallback } from "react";

import { Button, Skeleton, EmptyState } from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import { formatCurrency } from "../../../shared/utils/format";

import { getBillFinancialDetails } from "../services/billingService";

import "../billing.css";

interface Props {
  billId: string;
}

export default function TariffBreakdown({ billId }: Props) {
  const fetcher = useCallback(
    (signal: AbortSignal) => getBillFinancialDetails(billId, signal),
    [billId],
  );

  const query = useFetch(fetcher, Boolean(billId));

  if (query.loading) {
    return <Skeleton count={3} height={45} />;
  }

  if (query.error) {
    return (
      <EmptyState
        title="Unable to load tariff breakdown"
        action={<Button onClick={query.refresh}>Retry</Button>}
      />
    );
  }

  const bill = query.data;

  if (!bill) {
    return null;
  }

  const isOfficialTariff = bill.tariffVersion === "MDMS-PHASE3-V1";

  if (!isOfficialTariff) {
    return (
      <section className="billing-panel">
        <h2>Historical bill</h2>

        <p className="billing-note">
          This bill was generated using an earlier billing system. An itemized
          Phase 3 tariff breakdown is unavailable.
        </p>

        <div className="tariff-row total">
          <span>Recorded amount</span>

          <span>{formatCurrency(bill.amount)}</span>
        </div>
      </section>
    );
  }

  const rows = [
    {
      label: "Energy charge",
      amount: bill.energyCharge,
    },
    {
      label: "Monthly fixed charge",
      amount: bill.fixedCharge,
    },
    {
      label: "Tax",
      amount: bill.taxAmount,
    },
    {
      label: "Late fee",
      amount: bill.lateFee,
    },
  ];

  return (
    <section className="billing-panel">
      <h2>Tariff breakdown</h2>

      <p className="billing-note">Bill number: {bill.billNumber}</p>

      <div className="tariff-breakdown">
        {rows.map((row) => (
          <div className="tariff-row" key={row.label}>
            <span>{row.label}</span>

            <strong>{formatCurrency(row.amount)}</strong>
          </div>
        ))}

        <div className="tariff-row total">
          <span>Total bill amount</span>

          <span>{formatCurrency(bill.amount)}</span>
        </div>
      </div>

      {bill.lateFee > 0 && (
        <p className="billing-overdue-note">
          A late fee of {formatCurrency(bill.lateFee)} has been applied to this
          bill.
        </p>
      )}

      <p className="billing-note">Tariff version: {bill.tariffVersion}</p>
    </section>
  );
}
