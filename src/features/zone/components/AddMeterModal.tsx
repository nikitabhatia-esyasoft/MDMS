import { useCallback } from "react";
import { Controller, useForm } from "react-hook-form";

import { Modal, Input, Select, Button } from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";
import { useToast } from "../../../shared/toast/useToast";
import { getApiError } from "../../../services/apiError";

import {
  createMeter,
  updateMeter,
} from "../../../shared/services/meterManagementService";

import { getZoneCustomerOptions } from "../services/zoneService";

import type { Meter, MeterFormData } from "../types/zone";

interface Props {
  open: boolean;
  zoneId: string;
  onClose: () => void;
  onSaved: () => void;
  meter?: Meter;
}

const TODAY = Date.now();

export default function AddMeterModal({
  open,
  zoneId,
  onClose,
  onSaved,
  meter,
}: Props) {
  const { showToast } = useToast();

  const today = new Date(TODAY + 330 * 60 * 1000).toISOString().slice(0, 10);

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<MeterFormData>({
    defaultValues: {
      meterNumber: meter?.id ?? "",
      ownerId: meter?.ownerId ?? "",
      address: meter?.address ?? "",
      tariffCategory: meter?.tariffCategory ?? "",
      tariffRate: meter ? String(meter.tariffRate) : "",
      installedDate: meter?.installedDate ?? today,
    },
  });

  const fetcher = useCallback(
    (signal: AbortSignal) => getZoneCustomerOptions(zoneId, signal),
    [zoneId],
  );

  const customers = useFetch(fetcher, open && Boolean(zoneId));

  const availableCustomers = (customers.data ?? []).filter(
    (customer) =>
      customer.status === "Active" || customer.id === meter?.ownerId,
  );

  function closeModal() {
    if (!isSubmitting) {
      onClose();
    }
  }

  async function onSubmit(data: MeterFormData) {
    clearErrors("root");

    const validOwner = availableCustomers.some(
      (customer) => customer.id === data.ownerId,
    );

    if (!validOwner) {
      setError("ownerId", {
        message: "Select a valid customer from this zone.",
      });

      return;
    }

    const details = {
      ownerId: data.ownerId,
      address: data.address.trim(),
      tariffCategory: data.tariffCategory,
      tariffRate: Number(data.tariffRate),
      installedDate: data.installedDate,
    };

    try {
      const result = meter
        ? await updateMeter(meter.id, details)
        : await createMeter({
            ...details,
            meterNumber: data.meterNumber.trim().toUpperCase(),
          });

      showToast(result.message, "success");

      onSaved();

      onClose();
    } catch (error) {
      const message = getApiError(error, "Unable to save meter.");

      setError("root", {
        message,
      });

      showToast(message, "error");
    }
  }

  return (
    <Modal
      open={open}
      title={meter ? "Edit meter" : "Add meter"}
      onClose={closeModal}
      closeOnBackdrop={!isSubmitting}
    >
      <form className="zone-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <fieldset
          disabled={isSubmitting}
          className="zone-form"
          style={{
            border: 0,
            padding: 0,
            margin: 0,
            minWidth: 0,
          }}
        >
          <Input
            label="Meter number"
            readOnly={Boolean(meter)}
            placeholder="MTR-001"
            required
            {...register("meterNumber", {
              required: "Meter number is required",
              pattern: {
                value: /^[A-Za-z0-9-]{1,64}$/,
                message: "Enter a valid meter number",
              },
            })}
            error={errors.meterNumber?.message}
          />

          <Controller
            control={control}
            name="ownerId"
            rules={{
              required: "Select a customer",
            }}
            render={({ field }) => (
              <Select
                {...field}
                label="Customer"
                placeholder="Select customer"
                disabled={customers.loading}
                required
                options={availableCustomers.map((customer) => ({
                  label:
                    customer.name +
                    (customer.status !== "Active" ? " (Deactivated)" : ""),
                  value: customer.id,
                }))}
                error={errors.ownerId?.message}
              />
            )}
          />

          <Input
            label="Installation address"
            placeholder="Enter address"
            required
            {...register("address", {
              required: "Address is required",
              maxLength: {
                value: 500,
                message: "Address is too long",
              },
              validate: (value) =>
                value.trim().length >= 5 || "Enter a complete address",
            })}
            error={errors.address?.message}
          />

          <Select
            label="Tariff category"
            placeholder="Select category"
            required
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
            label="Tariff rate (₹ per kWh)"
            type="number"
            min={0}
            max={1000000}
            step="0.0001"
            placeholder="6.50"
            required
            {...register("tariffRate", {
              required: "Tariff rate is required",
              validate: (value) =>
                (/^\d+(\.\d{1,4})?$/.test(value) &&
                  Number(value) >= 0 &&
                  Number(value) <= 1000000) ||
                "Enter a valid non-negative rate",
            })}
            error={errors.tariffRate?.message}
          />

          <Input
            label="Installation date"
            type="date"
            min="1900-01-01"
            max={today}
            required
            {...register("installedDate", {
              required: "Installation date is required",
              validate: (value) =>
                (value >= "1900-01-01" && value <= today) ||
                "Enter a valid installation date",
            })}
            error={errors.installedDate?.message}
          />

          {meter && (
            <p className="form-helper">
              Meters with existing readings or bills cannot be transferred to
              another customer.
            </p>
          )}
        </fieldset>

        {customers.error && (
          <p className="form-error" role="alert">
            Unable to load customers.
          </p>
        )}

        {!customers.loading &&
          !customers.error &&
          availableCustomers.length === 0 && (
            <p className="form-helper">
              No eligible customers are available in this zone.
            </p>
          )}

        {errors.root?.message && (
          <p className="form-error" role="alert">
            {errors.root.message}
          </p>
        )}

        <div className="zone-actions">
          <Button
            variant="secondary"
            disabled={isSubmitting}
            onClick={closeModal}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            loading={isSubmitting}
            disabled={
              customers.loading ||
              Boolean(customers.error) ||
              !availableCustomers.length
            }
          >
            {meter ? "Save changes" : "Create meter"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
