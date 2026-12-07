import { useCallback, useState } from "react";
import type { FormEvent } from "react";
import { useTableQuery } from "../../../shared/hooks/useTableQuery";

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import {
  Button,
  ChartCard,
  ConfirmDialog,
  Input,
  Modal,
  PageHeader,
  Select,
  StatusBadge,
  Tabs,
} from "../../../shared/components";

import { useFetch } from "../../../shared/hooks/useFetch";
import { useToast } from "../../../shared/toast/useToast";
import { useIdentity } from "../../auth/context/useIdentity";

import { getApiError } from "../../../services/apiError";

import type { ListQuery } from "../../../shared/types/api";
import type { User } from "../../../shared/types/models";
import type { Column } from "../../../shared/types/table";

import EnterpriseTable from "../components/EnterpriseTable";

import {
  getEnterpriseUsers,
  getUserStatusHistory,
  getZoneOptions,
} from "../services/enterpriseService";

import { updateUser, setUserStatus } from "../services/userManagementService";

const roleLabels = {
  enterprise: "Enterprise admin",
  zone: "Zone admin",
  user: "Consumer",
};

export default function UserManagement() {
  const identity = useIdentity("enterprise");

  const { showToast } = useToast();

  // const [tab, setTab] =
  //   useState<"admins" | "consumers">("admins");

  const [selected, setSelected] = useState<User | null>(null);

  const [editing, setEditing] = useState<User | null>(null);

  const [statusUser, setStatusUser] = useState<User | null>(null);

  const [saving, setSaving] = useState(false);

  const [statusSaving, setStatusSaving] = useState(false);

  const [formError, setFormError] = useState("");

  const [revision, setRevision] = useState(0);

  const [year, setYear] = useState("");

  // const [statusFilter, setStatusFilter] =
  //   useState("");

  const table = useTableQuery();

  const requestedTab = table.getFilter("tab");
  const tab = requestedTab === "consumers" || requestedTab === "history" ? requestedTab : "admins";

  const statusFilter = table.getFilter("status");

  function setTab(value: "admins" | "consumers" | "history") {
    table.setFilter("tab", value);
  }

  const zones = useFetch(getZoneOptions);

  const history = useFetch(getUserStatusHistory);

  const snapshots = history.data ?? [];

  const yearValue = snapshots.some((row) => String(row.year) === year)
    ? year
    : String(snapshots[0]?.year ?? "");

  const snapshot = snapshots.find((row) => String(row.year) === yearValue);

  const total = snapshot ? snapshot.active + snapshot.deactivated : 0;

  const points = snapshot
    ? [
        {
          name: "Active",
          value: snapshot.active,
          color: "#22c55e",
        },
        {
          name: "Deactivated",
          value: snapshot.deactivated,
          color: "#ef4444",
        },
      ]
    : [];

  const load = useCallback(
    (query: ListQuery, signal: AbortSignal) =>
      getEnterpriseUsers(
        {
          ...query,
          filters: {
            ...query.filters,
            ...(tab === "consumers" ? { role: "user" } : { "role:ne": "user" }),
            ...(statusFilter ? { status: statusFilter } : {}),
          },
        },
        signal,
      ),
    [tab, statusFilter],
  );

  const zoneName = (row: User) =>
    row.zoneId
      ? (zones.data?.find((zone) => zone.id === row.zoneId)?.name ?? row.zoneId)
      : "All zones";

  const columns: Column<User>[] = [
    {
      id: "id",
      header: "User ID",
      accessor: "id",
      sortKey: "id",
      sortable: true,
    },
    {
      id: "name",
      header: "Name",
      accessor: "name",
      sortable: true,
      sortKey: "name",
    },
    {
      id: "email",
      header: "Email",
      accessor: "email",
      sortKey: "email",
      sortable: true,
    },
    {
      id: "role",
      header: "Role",
      render: (row) => roleLabels[row.role],
      sortKey: "role",
      sortable: true,
    },
    {
      id: "zone",
      header: "Zone",
      render: zoneName,
    },
    {
      id: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.status} />,
      sortKey: "status",
      sortable: true,
    },
  ];

  function refreshUsers() {
    setRevision((previous) => previous + 1);

    history.refresh();
  }

  function openEdit(user: User) {
    setFormError("");

    setEditing(user);
  }

  function closeEdit() {
    if (!saving) {
      setEditing(null);

      setFormError("");
    }
  }

  async function saveUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editing || saving) return;

    const data = new FormData(event.currentTarget);

    const name = String(data.get("name") ?? "").trim();

    const email = String(data.get("email") ?? "")
      .trim()
      .toLowerCase();

    const phone = String(data.get("phone") ?? "").trim();

    setFormError("");

    if (name.length < 2 || name.length > 150) {
      setFormError("Enter a valid name.");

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
      const result = await updateUser(editing.id, {
        name,
        email,
        phone,
      });

      showToast(
        result.message,
        result.credentialsEmailAccepted === false ? "warning" : "success",
        8000,
      );

      setEditing(null);

      refreshUsers();
    } catch (error) {
      const message = getApiError(error, "Unable to update user.");

      setFormError(message);

      showToast(message, "error");

      refreshUsers();
    } finally {
      setSaving(false);
    }
  }

  async function confirmStatusChange() {
    if (!statusUser || statusSaving) return;

    setStatusSaving(true);

    try {
      const result = await setUserStatus(
        statusUser.id,
        statusUser.status !== "Active",
      );

      showToast(result.message, "success");
    } catch (error) {
      showToast(getApiError(error, "Unable to change user status."), "error");
    } finally {
      setStatusSaving(false);

      setStatusUser(null);

      refreshUsers();
    }
  }

  return (
    <div className="enterprise-page table-workspace">
      <PageHeader
        title="User & Role Management"
        subtitle="Manage administrators, consumers and account status."
      />


      <Tabs
        idPrefix="enterprise-users"
        activeTab={tab}
        onChange={setTab}
        items={[
          {
            label: "Admins",
            value: "admins",
          },
          {
            label: "Consumers",
            value: "consumers",
          },
          {
            label: "Account history",
            value: "history",
          },
        ]}
      />

      <div
        id="enterprise-users-panel-history"
        aria-labelledby="enterprise-users-tab-history"
        role="tabpanel"
        hidden={tab !== "history"}
      >
        {tab === "history" && (
          <ChartCard
            title="Account status by year"
            emptyMessage="No accounts existed during this period."
            subtitle={
              snapshot
                ? `${total} accounts · ${snapshot.active} active · ${snapshot.deactivated} deactivated`
                : undefined
            }
            loading={history.loading}
            error={history.error}
            empty={!snapshot || total === 0}
            actions={
              <Select
                label="Snapshot year"
                value={yearValue}
                disabled={!snapshots.length}
                options={snapshots.map((row) => ({
                  label: String(row.year),
                  value: String(row.year),
                }))}
                onChange={(event) => setYear(event.target.value)}
              />
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={points}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="55%"
                  outerRadius="80%"
                  paddingAngle={points.every((point) => point.value > 0) ? 3 : 0}
                >
                  {points.map((point) => (
                    <Cell key={point.name} fill={point.color} />
                  ))}
                </Pie>

                <Tooltip />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        )}
      </div>

      {(["admins", "consumers"] as const).map((role) => (
        <div
          key={role}
          role="tabpanel"
          className="table-workspace-content"
          hidden={tab !== role}
          id={`enterprise-users-panel-${role}`}
          aria-labelledby={`enterprise-users-tab-${role}`}
        >
          {tab === role && (
              <EnterpriseTable
                key={`${tab}-${statusFilter}-${revision}`}
                load={load}
                columns={columns}
                searchField="name"
                statusOptions={["Active", "Deactivated"]}
                actions={[
                  {
                    label: "View user",
                    onClick: setSelected,
                  },
                  {
                    label: "Edit",
                    hidden: (row) => row.id === identity.userId,
                    onClick: openEdit,
                  },
                  {
                    label: "Deactivate",
                    danger: true,
                    hidden: (row) =>
                      row.id === identity.userId || row.status !== "Active",
                    onClick: setStatusUser,
                  },
                  {
                    label: "Activate",
                    hidden: (row) =>
                      row.id === identity.userId || row.status === "Active",
                    onClick: setStatusUser,
                  },
                ]}
              />
          )}
        </div>
      ))}

      <Modal
        open={Boolean(selected)}
        title={selected?.name ?? "User"}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="enterprise-detail">
            <StatusBadge status={selected.status} />

            <p>
              {selected.id}
              {" · "}
              {roleLabels[selected.role]}
              {" · "}
              {zoneName(selected)}
            </p>

            <p>Email: {selected.email}</p>

            <p>Phone: {selected.phone}</p>

            {selected.role === "user" && (
              <p>Assigned meters: {selected.meterCount}</p>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(editing)}
        title="Edit user"
        onClose={closeEdit}
        closeOnBackdrop={!saving}
      >
        {editing && (
          <form
            key={editing.id}
            className="enterprise-detail"
            onSubmit={saveUser}
          >
            <fieldset
              disabled={saving}
              className="enterprise-detail"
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
                defaultValue={editing.name}
              />

              <Input
                label="Email address"
                name="email"
                type="email"
                required
                maxLength={254}
                defaultValue={editing.email}
              />

              <Input
                label="Phone number"
                name="phone"
                type="tel"
                required
                maxLength={16}
                pattern={"\\+?[0-9]{7,15}"}
                defaultValue={editing.phone}
              />

              <Input label="Role" value={roleLabels[editing.role]} readOnly />

              <Input label="Assigned zone" value={zoneName(editing)} readOnly />

              <p className="form-helper">
                Changing the email address generates a new temporary password
                and sends credentials to the updated address.
              </p>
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
              <Button variant="secondary" disabled={saving} onClick={closeEdit}>
                Cancel
              </Button>

              <Button type="submit" loading={saving}>
                Save changes
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(statusUser)}
        title={
          statusUser?.status === "Active" ? "Deactivate user" : "Activate user"
        }
        danger={statusUser?.status === "Active"}
        loading={statusSaving}
        confirmLabel={
          statusUser?.status === "Active" ? "Deactivate" : "Activate"
        }
        message={
          statusUser?.status === "Active"
            ? `Deactivate ${statusUser.name}? This user will no longer be able to sign in. Assigned meters, zones and historical records will be preserved.`
            : `Activate ${statusUser?.name ?? ""}? This restores their individual account status. Zone restrictions still apply.`
        }
        onCancel={() => {
          if (!statusSaving) {
            setStatusUser(null);
          }
        }}
        onConfirm={() => {
          void confirmStatusChange();
        }}
      />
    </div>
  );
}
