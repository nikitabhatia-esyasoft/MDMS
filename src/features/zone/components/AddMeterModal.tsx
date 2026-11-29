import { useCallback, useEffect } from "react";

import { useForm } from "react-hook-form";

import { Modal, Input, Select, Button } from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import { getZoneCustomerOptions } from "../services/zoneService";

import type { MeterFormData } from "../types/zone";

interface Props {
  open: boolean;
  zoneId: string;
  onClose: () => void;
  onValidated: () => void;
}

const TODAY = new Date().toISOString().slice(0, 10);

export default function AddMeterModal({
  open,
  zoneId,
  onClose,
  onValidated,
}: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MeterFormData>({
    defaultValues: {
      meterNumber: "",
      ownerId: "",
      address: "",
      tariffCategory: "",
      installedDate: "",
    },
  });

  const fetcher = useCallback(
    (signal: AbortSignal) => getZoneCustomerOptions(zoneId, signal),
    [zoneId],
  );

  const customers = useFetch(fetcher, open && Boolean(zoneId));

  useEffect(() => {
    if (open) {
      reset();
    }
  }, [open, reset]);

  function onSubmit(data: MeterFormData) {
    const validOwner = customers.data?.some(
      (customer) => customer.id === data.ownerId,
    );

    if (!validOwner) return;

    onValidated();
    onClose();
  }

  return (
    <Modal open={open} title="Add new meter" onClose={onClose}>
      <form className="zone-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          label="Meter number"
          placeholder="MTR-001"
          {...register("meterNumber", {
            required: "Meter number is required",
            pattern: {
              value: /^[A-Za-z0-9-]+$/,
              message: "Enter a valid meter number",
            },
          })}
          error={errors.meterNumber?.message}
        />

        <Select
          label="Customer"
          placeholder="Select customer"
          disabled={customers.loading}
          options={(customers.data ?? []).map((customer) => ({
            label: customer.name,
            value: customer.id,
          }))}
          {...register("ownerId", {
            required: "Select a customer",
          })}
          error={errors.ownerId?.message}
        />

        <Input
          label="Installation address"
          placeholder="Enter address"
          {...register("address", {
            required: "Address is required",
            minLength: {
              value: 5,
              message: "Enter a complete address",
            },
          })}
          error={errors.address?.message}
        />

        <Select
          label="Tariff category"
          placeholder="Select category"
          options={[
            {
              label: "Residential",
              value: "Residential",
            },
            {
              label: "Commercial",
              value: "Commercial",
            },
            {
              label: "Industrial",
              value: "Industrial",
            },
          ]}
          {...register("tariffCategory", {
            required: "Select a tariff category",
          })}
          error={errors.tariffCategory?.message}
        />

        <Input
          max={TODAY}
          {...register("installedDate", {
            required: "Installation date is required",
            validate: (value) => value <= TODAY || "Installation date cannot be in the future",
          })}
          error={errors.installedDate?.message}
        />

        {customers.error && (
          <p className="zone-muted">Unable to load customers.</p>
        )}

        <div className="zone-actions">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={customers.loading || !customers.data?.length}
          >
            Validate meter
          </Button>
        </div>

        <p className="zone-muted">
          Phase 1: Form validation only. No meter will be saved.
        </p>
      </form>
    </Modal>
  );
}
