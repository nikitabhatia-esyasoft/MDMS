import { useCallback, useEffect, useState } from "react";

import { ShieldCheck, RefreshCw, Save, LockKeyhole } from "lucide-react";

import { PageHeader } from "../../../shared/components";

import type {
  EditableRole,
  PermissionChange,
  PermissionKey,
  PermissionMatrixRow,
} from "../../../shared/permissions/permissions";

import {
  getPermissionMatrix,
  updatePermissionMatrix,
} from "../../../shared/permissions/permissionService";

import "../styles/permissions.css";

function getRoleValue(row: PermissionMatrixRow, role: EditableRole) {
  return role === "user" ? row.customerAllowed : row.zoneAllowed;
}

export default function Permissions() {
  const [original, setOriginal] = useState<PermissionMatrixRow[]>([]);

  const [rows, setRows] = useState<PermissionMatrixRow[]>([]);

  const [role, setRole] = useState<EditableRole>("zone");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);

    setError("");

    try {
      const data = await getPermissionMatrix(signal);

      if (signal?.aborted) {
        return;
      }

      setOriginal(data);

      setRows(data.map((row) => ({ ...row })));
    } catch {
      if (!signal?.aborted) {
        setError("Unable to load the permissions matrix.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(controller.signal);

    return () => controller.abort();
  }, [load]);

  const changes: PermissionChange[] = rows.flatMap((row) => {
    const previous = original.find((item) => item.key === row.key);

    if (!previous) {
      return [];
    }

    const currentValue = getRoleValue(row, role);

    const previousValue = getRoleValue(previous, role);

    if (currentValue === null || currentValue === previousValue) {
      return [];
    }

    return [
      {
        key: row.key,

        isAllowed: currentValue,
      },
    ];
  });

  const eligibleRows = rows.filter((row) => getRoleValue(row, role) !== null);

  const allowedCount = eligibleRows.filter(
    (row) => getRoleValue(row, role) === true,
  ).length;

  const categories = [...new Set(rows.map((row) => row.category))];

  function toggle(key: PermissionKey, checked: boolean) {
    setSuccess("");

    setRows((previous) =>
      previous.map((row) => {
        if (row.key !== key) {
          return row;
        }

        if (getRoleValue(row, role) === null) {
          return row;
        }

        return role === "user"
          ? {
              ...row,
              customerAllowed: checked,
            }
          : {
              ...row,
              zoneAllowed: checked,
            };
      }),
    );
  }

  function changeRole(next: EditableRole) {
    if (
      changes.length > 0 &&
      !window.confirm("Discard unsaved permission changes?")
    ) {
      return;
    }

    setRows(original.map((row) => ({ ...row })));

    setRole(next);

    setSuccess("");

    setError("");
  }

  function reset() {
    setRows(original.map((row) => ({ ...row })));

    setSuccess("");

    setError("");
  }

  async function reload() {
    if (
      changes.length > 0 &&
      !window.confirm("Discard unsaved permission changes?")
    ) {
      return;
    }

    setSuccess("");

    await load();
  }

  async function save() {
    if (saving || changes.length === 0) {
      return;
    }

    setSaving(true);

    setError("");

    setSuccess("");

    try {
      const result = await updatePermissionMatrix(role, changes);

      await load();

      setSuccess(`${result.changedCount} permission(s) updated.`);
    } catch {
      setError("Unable to save permissions. " + "Please retry.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="enterprise-page permissions-page">
      <PageHeader
        title="Role Permissions"
        subtitle="Configure permitted operations for customer and zone administrator roles."
      />

      <div className="permissions-summary">
        <div className="permissions-stat">
          <span>Configurable permissions</span>

          <strong>{eligibleRows.length}</strong>
        </div>

        <div className="permissions-stat">
          <span>Allowed</span>

          <strong>{allowedCount}</strong>
        </div>

        <div className="permissions-stat">
          <span>Denied</span>

          <strong>{eligibleRows.length - allowedCount}</strong>
        </div>
      </div>

      <div className="permissions-notice">
        <ShieldCheck size={22} />

        <div>
          <strong>Existing security boundaries remain active</strong>

          <p>
            Permissions do not override customer ownership, zone isolation or
            Enterprise administrator restrictions.
          </p>
        </div>
      </div>

      <div className="permissions-toolbar">
        <div className="permissions-role-selector">
          <label htmlFor="editable-role">Role to edit</label>

          <select
            id="editable-role"
            value={role}
            disabled={saving || loading}
            onChange={(event) => changeRole(event.target.value as EditableRole)}
          >
            <option value="zone">Zone Administrator</option>

            <option value="user">Customer</option>
          </select>
        </div>

        <button
          type="button"
          className="permissions-secondary"
          disabled={saving || loading}
          onClick={() => void reload()}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <p className="permissions-error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="permissions-success" role="status">
          {success}
        </p>
      )}

      {loading ? (
        <p role="status">Loading permissions...</p>
      ) : rows.length === 0 ? (
        <p>No permissions available.</p>
      ) : (
        <div className="permissions-table-wrapper">
          <table className="permissions-table">
            <thead>
              <tr>
                <th>Permission</th>

                <th>Customer</th>

                <th>Zone Admin</th>

                <th>Enterprise</th>
              </tr>
            </thead>

            <tbody>
              {categories.map((category) => (
                <PermissionCategory
                  key={category}
                  category={category}
                  rows={rows.filter((row) => row.category === category)}
                  role={role}
                  saving={saving}
                  onToggle={toggle}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="permissions-footer">
        <span>{changes.length} unsaved change(s)</span>

        <div className="permissions-footer-actions">
          <button
            type="button"
            className="permissions-secondary"
            disabled={saving || loading || changes.length === 0}
            onClick={reset}
          >
            Discard changes
          </button>

          <button
            type="button"
            className="permissions-primary"
            disabled={saving || loading || changes.length === 0}
            onClick={() => void save()}
          >
            <Save size={16} />

            {saving ? "Saving..." : "Save permissions"}
          </button>
        </div>
      </div>
    </div>
  );
}

interface CategoryProps {
  category: string;

  rows: PermissionMatrixRow[];

  role: EditableRole;

  saving: boolean;

  onToggle: (key: PermissionKey, checked: boolean) => void;
}

function PermissionCategory({
  category,
  rows,
  role,
  saving,
  onToggle,
}: CategoryProps) {
  return (
    <>
      <tr className="permissions-category">
        <th colSpan={4}>{category}</th>
      </tr>

      {rows.map((row) => (
        <tr key={row.key}>
          <td>
            <strong>{row.label}</strong>

            <small>{row.key}</small>
          </td>

          <td>
            <PermissionCell
              label={`${row.label}: Customer`}
              value={row.customerAllowed}
              editable={role === "user" && !saving}
              onChange={(checked) => onToggle(row.key, checked)}
            />
          </td>

          <td>
            <PermissionCell
              label={`${row.label}: Zone Admin`}
              value={row.zoneAllowed}
              editable={role === "zone" && !saving}
              onChange={(checked) => onToggle(row.key, checked)}
            />
          </td>

          <td>
            <span
              className="permissions-locked"
              title="Protected administrator permission"
            >
              <LockKeyhole size={14} />
              Protected
            </span>
          </td>
        </tr>
      ))}
    </>
  );
}

interface CellProps {
  label: string;

  value: boolean | null;

  editable: boolean;

  onChange: (checked: boolean) => void;
}

function PermissionCell({ label, value, editable, onChange }: CellProps) {
  if (value === null) {
    return <span className="permissions-na">N/A</span>;
  }

  return (
    <label className="permissions-checkbox">
      <input
        type="checkbox"
        aria-label={label}
        checked={value}
        disabled={!editable}
        onChange={(event) => onChange(event.target.checked)}
      />

      <span>{value ? "Allowed" : "Denied"}</span>
    </label>
  );
}
