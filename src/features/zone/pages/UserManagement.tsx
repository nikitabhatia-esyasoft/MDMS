import { useCallback, useState } from "react";
import type { FormEvent } from "react";
import CsvImportButton from "../components/CsvImportButton";

import {
  PageHeader,
  Input,
  Select,
  DataTable,
  StatusBadge,
  Button,
  Modal,
  ConfirmDialog,
  EmptyState,
  Loader,
} from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";
//import { useDebounce } from "../../../shared/hooks/useDebounce";
import { useToast } from "../../../shared/toast/useToast";

import { getApiError } from "../../../services/apiError";
import { useTableQuery } from "../../../shared/hooks/useTableQuery";

import type { Column } from "../../../shared/types/table";

import { useZoneId } from "../hooks/useZoneId";
import { usePermissions } from "../../../shared/permissions/usePermissions";
import { PERMISSIONS } from "../../../shared/permissions/permissions";
import PermissionGate from "../../../shared/permissions/PermissionGate";

import { getZoneCustomers, getCustomerMeters } from "../services/zoneService";

import {
  createCustomer,
  updateCustomer,
  setCustomerStatus,
} from "../services/customerManagementService";

import type { Customer } from "../types/zone";

import "../zone.css";

const columns: Column<Customer>[] = [
  {
    id: "id",
    accessor: "id",
    header: "Customer ID",
    sortable: true,
  },
  {
    id: "name",
    accessor: "name",
    header: "Name",
    sortable: true,
  },
  {
    id: "email",
    accessor: "email",
    header: "Email",
    sortable: true,
  },
  {
    id: "phone",
    accessor: "phone",
    header: "Phone",
    sortable: true,
  },
  {
    id: "meterCount",
    accessor: "meterCount",
    header: "Meters",
    sortable: true,
  },
  {
    id: "status",
    header: "Status",
    render: (customer) => <StatusBadge status={customer.status} />,
    sortable: true,
  },
];

export default function UserManagement() {
  const { can } = usePermissions();
  const zone = useZoneId();

  const zoneId = zone.zoneId;

  const { showToast } = useToast();

  //const [search, setSearch] = useState("");

  //const [status, setStatus] = useState("");

  //const [page, setPage] = useState(1);

  //const [pageSize, setPageSize] = useState(10);

  // const [sort, setSort] = useState<SortState>({
  //   key: "name",
  //   direction: "asc",
  // });

  const [selected, setSelected] = useState<Customer | null>(null);

  const [form, setForm] = useState<Customer | "add" | null>(null);

  const [statusCustomer, setStatusCustomer] = useState<Customer | null>(null);

  const [saving, setSaving] = useState(false);

  const [statusSaving, setStatusSaving] = useState(false);

  const [formError, setFormError] = useState("");

  // const debouncedSearch = useDebounce(search);

  //const sortValue = sort.direction === "desc" ? `-${sort.key}` : sort.key;

  const table = useTableQuery("name", [
    "id",
    "name",
    "email",
    "phone",
    "meterCount",
    "status",
  ]);

  const {
    page,
    pageSize,
    search,
    debouncedSearch,
    sort,
    setPage,
    setPageSize,
    setSearch,
  } = table;

  const status = table.getFilter("status");

  const setStatus = (value: string) => table.setFilter("status", value);

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getZoneCustomers(
        zoneId,
        {
          page,
          pageSize,
          search: debouncedSearch,
          status,
          sort,
        },
        signal,
      ),
    [zoneId, page, pageSize, debouncedSearch, status, sort],
  );

  const query = useFetch(fetcher, Boolean(zoneId));

  const customerId = selected?.id ?? "";

  const meterFetcher = useCallback(
    (signal: AbortSignal) => getCustomerMeters(zoneId, customerId, signal),
    [zoneId, customerId],
  );

  const meters = useFetch(meterFetcher, Boolean(zoneId && customerId));

  const editingCustomer = form && form !== "add" ? form : null;

  function openForm(value: Customer | "add") {
    setFormError("");
    setForm(value);
  }

  function closeForm() {
    if (!saving) {
      setForm(null);
      setFormError("");
    }
  }

  function refreshCustomers() {
    setPage(1);
    query.refresh();
  }

  async function saveCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (form === "add" ? !can(PERMISSIONS.CUSTOMERS_CREATE) : !can(PERMISSIONS.CUSTOMERS_UPDATE)) return;
    if (!form || saving) return;

    const data = new FormData(event.currentTarget);

    const name = String(data.get("name") ?? "").trim();

    const email = String(data.get("email") ?? "")
      .trim()
      .toLowerCase();

    const phone = String(data.get("phone") ?? "").trim();

    setFormError("");

    if (name.length < 2 || name.length > 150) {
      setFormError("Enter a name containing 2 to 150 characters.");

      return;
    }

    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Enter a valid email address.");

      return;
    }

    if (!/^\+?[0-9]{7,15}$/.test(phone)) {
      setFormError("Enter a valid phone number.");

      return;
    }

    setSaving(true);

    try {
      const payload = {
        name,
        email,
        phone,
      };

      const result =
        form === "add"
          ? await createCustomer(payload)
          : await updateCustomer(form.id, payload);

      showToast(
        result.message,
        result.credentialsEmailAccepted === false ? "warning" : "success",
        8000,
      );

      setForm(null);

      refreshCustomers();
    } catch (error) {
      const message = getApiError(error, "Unable to save customer.");

      setFormError(message);

      showToast(message, "error");

      refreshCustomers();
    } finally {
      setSaving(false);
    }
  }

  async function confirmStatusChange() {
    if (!can(PERMISSIONS.CUSTOMERS_STATUS)) return;
    if (!statusCustomer || statusSaving) return;

    setStatusSaving(true);

    try {
      const activate = statusCustomer.status !== "Active";

      const result = await setCustomerStatus(statusCustomer.id, activate);

      showToast(result.message, "success");
    } catch (error) {
      showToast(
        getApiError(error, "Unable to change customer status."),
        "error",
      );
    } finally {
      setStatusSaving(false);

      setStatusCustomer(null);

      refreshCustomers();
    }
  }

  return (
    <div className="zone-page table-workspace">
      <PageHeader
        title="Customer Management"
        subtitle="Create and manage customers in your assigned zone."
        actions={
          <>
            {can(PERMISSIONS.IMPORTS_MANAGE) &&
              can(PERMISSIONS.CUSTOMERS_CREATE) && (
                <CsvImportButton kind="customers" onImported={query.refresh} />
              )}
            <PermissionGate permission={PERMISSIONS.CUSTOMERS_CREATE}>
              <Button disabled={!zoneId} onClick={() => openForm("add")}>
                Add customer
              </Button>
            </PermissionGate>
          </>
        }
      />

      <section className="zone-panel table-workspace-content">
        <div className="zone-filters">
          <Input
            label="Search customer"
            placeholder="Enter customer name"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
          />

          <Select
            label="Status"
            value={status}
            options={[
              { label: "All", value: "" },
              {
                label: "Active",
                value: "Active",
              },
              {
                label: "Deactivated",
                value: "Deactivated",
              },
            ]}
            onChange={(event) => {
              setStatus(event.target.value);
            }}
          />
        </div>

        <DataTable<Customer>
          columns={columns}
          data={query.data?.data ?? []}
          getRowId={(customer) => customer.id}
          loading={zone.loading || query.loading}
          error={zone.error || query.error}
          page={page}
          pageSize={pageSize}
          totalItems={query.data?.items ?? 0}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          sort={table.sortState}
          onSortChange={table.setSortState}
          actions={[
            {
              label: "View details",
              onClick: setSelected,
            },
            {
              label: "Edit",
              hidden: () => !can(PERMISSIONS.CUSTOMERS_UPDATE),
              onClick: openForm,
            },
            {
              label: "Deactivate",
              danger: true,
              hidden: (customer) =>
                customer.status !== "Active" ||
                !can(PERMISSIONS.CUSTOMERS_STATUS),
              onClick: setStatusCustomer,
            },
            {
              label: "Activate",
              hidden: (customer) =>
                customer.status === "Active" ||
                !can(PERMISSIONS.CUSTOMERS_STATUS),
              onClick: setStatusCustomer,
            },
          ]}
        />
      </section>

      <Modal
        open={
          form !== null &&
          (form === "add"
            ? can(PERMISSIONS.CUSTOMERS_CREATE)
            : can(PERMISSIONS.CUSTOMERS_UPDATE))
        }
        title={form === "add" ? "Add customer" : "Edit customer"}
        onClose={closeForm}
        closeOnBackdrop={!saving}
      >
        {form && (
          <form
            key={form === "add" ? "add" : form.id}
            className="zone-form"
            onSubmit={saveCustomer}
          >
            <fieldset
              disabled={saving}
              className="zone-form"
              style={{
                border: 0,
                padding: 0,
                margin: 0,
                minWidth: 0,
              }}
            >
              <Input
                label="Full name"
                name="name"
                required
                minLength={2}
                maxLength={150}
                defaultValue={editingCustomer?.name}
              />

              <Input
                label="Email address"
                name="email"
                type="email"
                required
                maxLength={254}
                defaultValue={editingCustomer?.email}
              />

              <Input
                label="Phone number"
                name="phone"
                type="tel"
                required
                maxLength={16}
                pattern={"\\+?[0-9]{7,15}"}
                defaultValue={editingCustomer?.phone}
              />

              {form === "add" ? (
                <p className="form-helper">
                  The customer will automatically be assigned to your zone.
                  Login credentials will be sent by email.
                </p>
              ) : (
                <p className="form-helper">
                  Changing the email address generates a new temporary password
                  and sends credentials to the new address.
                </p>
              )}
            </fieldset>

            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 12,
              }}
            >
              <Button variant="secondary" disabled={saving} onClick={closeForm}>
                Cancel
              </Button>

              <Button
                type="submit"
                loading={saving}
                disabled={
                  form === "add"
                    ? !can(PERMISSIONS.CUSTOMERS_CREATE)
                    : !can(PERMISSIONS.CUSTOMERS_UPDATE)
                }
              >
                {form === "add" ? "Create customer" : "Save changes"}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={statusCustomer !== null}
        title={
          statusCustomer?.status === "Active"
            ? "Deactivate customer"
            : "Activate customer"
        }
        danger={statusCustomer?.status === "Active"}
        loading={statusSaving}
        confirmLabel={
          statusCustomer?.status === "Active" ? "Deactivate" : "Activate"
        }
        message={
          statusCustomer?.status === "Active"
            ? `Deactivate ${statusCustomer.name}? This customer will no longer be able to sign in. Their assigned meters and historical records will be preserved.`
            : `Activate ${statusCustomer?.name ?? ""}? This will restore access if their zone is active.`
        }
        onCancel={() => {
          if (!statusSaving) {
            setStatusCustomer(null);
          }
        }}
        onConfirm={() => {
          void confirmStatusChange();
        }}
      />

      <Modal
        open={Boolean(selected)}
        title="Customer details"
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="zone-form">
            <div className="zone-details-grid">
              <div>
                <span>Name</span>
                <strong>{selected.name}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{selected.email}</strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>{selected.phone}</strong>
              </div>

              <div>
                <span>Status</span>
                <StatusBadge status={selected.status} />
              </div>

              <div>
                <span>Assigned meters</span>
                <strong>{selected.meterCount}</strong>
              </div>
            </div>

            <h3>Assigned meters</h3>

            {meters.loading ? (
              <Loader message="Loading meters..." />
            ) : meters.error ? (
              <EmptyState title="Unable to load meters" />
            ) : !meters.data?.length ? (
              <EmptyState title="No meters assigned" />
            ) : (
              meters.data.map((meter) => (
                <div className="zone-meter-item" key={meter.id}>
                  <strong>{meter.id}</strong>

                  <StatusBadge status={meter.status} />
                </div>
              ))
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
