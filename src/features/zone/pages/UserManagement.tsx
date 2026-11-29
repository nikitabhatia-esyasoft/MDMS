import {
  useCallback,
  useState,
} from "react";

import {
  PageHeader,
  Input,
  Select,
  DataTable,
  StatusBadge,
  Button,
  Modal,
  EmptyState,
  Loader,
} from "../../../shared/components";

import { useFetch } from
  "../../../shared/hooks/useFetch";

import { useDebounce } from
  "../../../shared/hooks/useDebounce";

import { useZoneId } from
  "../hooks/useZoneId";

import {
  getZoneCustomers,
  getCustomerMeters,
} from "../services/zoneService";

import type {
  Customer,
} from "../types/zone";

import "../zone.css";

export default function UserManagement() {
  const zone = useZoneId();

  const zoneId = zone.zoneId;

  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState("");

  const [page, setPage] =
    useState(1);

  const [pageSize, setPageSize] =
    useState(10);

  const [selected, setSelected] =
    useState<Customer | null>(null);

  const debouncedSearch =
    useDebounce(search);

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getZoneCustomers(
        zoneId,
        {
          page,
          pageSize,
          search: debouncedSearch,
          status,
        },
        signal
      ),
    [
      zoneId,
      page,
      pageSize,
      debouncedSearch,
      status,
    ]
  );

  const query = useFetch(
    fetcher,
    Boolean(zoneId)
  );

  const customerId = selected?.id ?? "";

  const meterFetcher = useCallback(
    (signal: AbortSignal) =>
      getCustomerMeters(
        zoneId,
        customerId,
        signal
      ),
    [zoneId, customerId]
  );

  const meters = useFetch(
    meterFetcher,
    Boolean(zoneId && customerId)
  );

  const columns = [
    {
      id: "id",
      accessor: "id" as const,
      header: "Customer ID",
    },
    {
      id: "name",
      accessor: "name" as const,
      header: "Name",
    },
    {
      id: "email",
      accessor: "email" as const,
      header: "Email",
    },
    {
      id: "phone",
      accessor: "phone" as const,
      header: "Phone",
    },
    {
      id: "meterCount",
      accessor: "meterCount" as const,
      header: "Meters",
    },
    {
      id: "status",
      accessor: "status" as const,
      header: "Status",
      render: (customer: Customer) => (
        <StatusBadge status={customer.status} />
      ),
    },
    {
      id: "actions",
      header: "Actions",
      render: (customer: Customer) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setSelected(customer)}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <div className="zone-page">

      <PageHeader
        title="Customer Management"
        subtitle="View customers and their assigned meters."
      />

      <section className="zone-panel">

        <div className="zone-filters">

          <Input
            label="Search customer"
            placeholder="Enter customer name"
            value={search}
            onChange={event => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />

          <Select
            label="Status"
            value={status}
            options={[
              { label: "All", value: "" },
              { label: "Active", value: "Active" },
              { label: "Deactivated", value: "Deactivated" },
            ]}
            onChange={event => {
              setStatus(event.target.value);
              setPage(1);
            }}
          />

        </div>

        <DataTable<Customer>
          columns={columns}
          data={query.data?.data ?? []}
          getRowId={customer => customer.id}
          loading={zone.loading || query.loading}
          error={zone.error || query.error}
          page={page}
          pageSize={pageSize}
          totalItems={query.data?.items ?? 0}
          onPageChange={setPage}
          onPageSizeChange={size => {
            setPageSize(size);
            setPage(1);
          }}
        />

      </section>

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

            </div>

            <h3>Assigned meters</h3>

            {meters.loading ? (
              <Loader message="Loading meters..." />
            ) : meters.error ? (
              <EmptyState
                title="Unable to load meters"
              />
            ) : !meters.data?.length ? (
              <EmptyState
                title="No meters assigned"
              />
            ) : (
              meters.data.map(meter => (
                <div
                  className="zone-meter-item"
                  key={meter.id}
                >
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