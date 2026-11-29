import { useCallback, useEffect } from "react";

import { Controller, useForm } from "react-hook-form";

import { Modal, Input, Select, Button } from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";

import { getZoneCustomerOptions } from "../services/zoneService";

import type { Meter, MeterFormData } from "../types/zone";

interface Props {
  open: boolean;
  zoneId: string;
  onClose: () => void;
  onValidated: () => void;
  meter?: Meter;
}

const TODAY = new Date().toISOString().slice(0, 10);

export default function AddMeterModal({
  open,
  zoneId,
  onClose,
  onValidated,
  meter,
}: Props) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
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
      reset(meter ? {
        meterNumber: meter.id, ownerId: meter.ownerId, address: meter.address,
        tariffCategory: meter.tariffCategory, installedDate: meter.installedDate,
      } : undefined);
    }
  }, [open, meter, reset]);

  function onSubmit(data: MeterFormData) {
    const validOwner = customers.data?.some(
      (customer) => customer.id === data.ownerId,
    );

    if (!validOwner) {
      setError("ownerId", { message: "Select a customer from this zone." });
      return;
    }

    onValidated();
    onClose();
  }

  return (
    <Modal open={open} title={meter ? "Edit meter" : "Add meter"} onClose={onClose}>
      <form className="zone-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          label="Meter ID"
          readOnly={Boolean(meter)}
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

        <Controller
          control={control}
          name="ownerId"
          rules={{ required: "Select a customer" }}
          render={({ field }) => (
            <Select
              {...field}
              label="Customer"
              placeholder="Select customer"
              disabled={customers.loading}
              options={(customers.data ?? []).map((customer) => ({
                label: customer.name,
                value: customer.id,
              }))}
              error={errors.ownerId?.message}
            />
          )}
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
          ]}
          {...register("tariffCategory", {
            required: "Select a tariff category",
          })}
          error={errors.tariffCategory?.message}
        />

        <Input
          label="Installation date"
          type="date"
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
          Demo forms validate entries before you close them.
        </p>
      </form>
    </Modal>
  );
}
