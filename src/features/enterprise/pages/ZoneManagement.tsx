import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import {
  Button,
  ConfirmDialog,
  Input,
  Modal,
  PageHeader,
  StatusBadge,
} from "../../../shared/components";

import type { Column } from "../../../shared/types/table";
import type { Zone } from "../../../shared/types/models";

import { useToast } from "../../../shared/toast/useToast";
import { getApiError } from "../../../services/apiError";

import EnterpriseTable from "../components/EnterpriseTable";
import ZoneLocationPicker from "../components/ZoneLocationPicker";
import type { ZoneLocationAddress } from "../components/ZoneLocationPicker";

import { getEnterpriseZones } from "../services/enterpriseService";

import {
  createZone,
  updateZone,
  setZoneStatus,
} from "../services/zoneManagementService";

import type { ZoneDetailsInput } from "../services/zoneManagementService";

interface ZoneLocationFields extends ZoneLocationAddress {
  latitude: string;
  longitude: string;
}

const emptyLocation: ZoneLocationFields = {
  location: "",
  pincode: "",
  latitude: "",
  longitude: "",
};

const columns: Column<Zone>[] = [
  {
    id: "id",
    header: "Zone ID",
    accessor: "id",
    sortable: true,
  },
  {
    id: "name",
    header: "Zone name",
    accessor: "name",
    sortable: true,
  },
  {
    id: "admin",
    header: "Assigned admin",
    accessor: "adminName",
  },
  {
    id: "meters",
    header: "Total meters",
    accessor: "totalMeters",
    align: "right",
    sortable: true,
  },
  {
    id: "activeMeters",
    header: "Active meters",
    accessor: "activeMeters",
    align: "right",
    sortable: true,
  },
  {
    id: "status",
    header: "Status",
    render: (row) => <StatusBadge status={row.status} />,
  },
];

export default function ZoneManagement() {
  const navigate = useNavigate();

  const { showToast } = useToast();

  const [form, setForm] = useState<Zone | "add" | null>(null);

  const [statusZone, setStatusZone] = useState<Zone | null>(null);

  const [saving, setSaving] = useState(false);

  const [statusSaving, setStatusSaving] = useState(false);

  const [formError, setFormError] = useState("");
  const [locationFields, setLocationFields] = useState(emptyLocation);
  const manualLocationVersion = useRef(0);

  const [revision, setRevision] = useState(0);

  const selectedZone = form && form !== "add" ? form : null;

  const latitude = Number(locationFields.latitude);
  const longitude = Number(locationFields.longitude);
  const position =
    locationFields.latitude && locationFields.longitude &&
    Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
      ? { lat: latitude, lng: longitude }
      : null;

  function updateLocationField(name: keyof ZoneLocationFields, value: string) {
    manualLocationVersion.current++;
    setLocationFields((current) => ({ ...current, [name]: value }));
  }

  function refreshTable() {
    setRevision((previous) => previous + 1);
  }

  function openForm(value: Zone | "add") {
    setFormError("");
    setLocationFields(value === "add" ? emptyLocation : {
      location: value.location ?? "",
      pincode: value.pincode ?? "",
      latitude: String(value.latitude ?? ""),
      longitude: String(value.longitude ?? ""),
    });
    setForm(value);
  }

  function closeForm() {
    if (!saving) {
      setForm(null);
      setFormError("");
    }
  }

  async function saveZone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form || saving) return;

    const data = new FormData(event.currentTarget);

    function value(name: string) {
      return String(data.get(name) ?? "").trim();
    }

    const latitude = value("latitude");
    const longitude = value("longitude");

    const details: ZoneDetailsInput = {
      name: value("name"),
      location: value("location"),
      pincode: value("pincode"),
      description: value("description"),
      latitude: Number(latitude),
      longitude: Number(longitude),
    };

    setFormError("");

    if (details.name.length < 2 || !details.location || !details.description) {
      setFormError("Enter a valid zone name, location and description.");

      return;
    }

    if (!/^[0-9]{6}$/.test(details.pincode)) {
      setFormError("Enter a six-digit pincode.");
      return;
    }

    if (
      !latitude ||
      !longitude ||
      !Number.isFinite(details.latitude) ||
      !Number.isFinite(details.longitude) ||
      details.latitude < -90 ||
      details.latitude > 90 ||
      details.longitude < -180 ||
      details.longitude > 180
    ) {
      setFormError("Enter valid coordinates.");
      return;
    }

    manualLocationVersion.current++;
    setSaving(true);

    try {
      if (form === "add") {
        const result = await createZone({
          ...details,
          adminName: value("adminName"),
          adminEmail: value("adminEmail"),
          adminPhone: value("adminPhone"),
        });

        showToast(
          result.message,
          result.credentialsEmailAccepted ? "success" : "warning",
          8000,
        );
      } else {
        const result = await updateZone(form.id, details);

        showToast(result.message, "success");
      }

      setForm(null);

      refreshTable();
    } catch (error) {
      const message = getApiError(error, "Unable to save zone.");

      setFormError(message);

      showToast(message, "error");

      refreshTable();
    } finally {
      setSaving(false);
    }
  }

  async function confirmStatusChange() {
    if (!statusZone || statusSaving) return;

    setStatusSaving(true);

    try {
      const activate = statusZone.status !== "Active";

      const result = await setZoneStatus(
        statusZone.id,
        activate,
        activate ? undefined : statusZone.activeMeters,
      );

      showToast(result.message, "success");
    } catch (error) {
      showToast(getApiError(error, "Unable to change zone status."), "error");
    } finally {
      setStatusSaving(false);

      setStatusZone(null);

      refreshTable();
    }
  }

  return (
    <div className="enterprise-page table-workspace">
      <PageHeader
        title="Zone Management"
        subtitle="Manage service zones and their administrators."
        actions={<Button onClick={() => openForm("add")}>Add zone</Button>}
      />

      <EnterpriseTable
        key={revision}
        load={getEnterpriseZones}
        columns={columns}
        searchField="name"
        statusOptions={["Active", "Deactivated"]}
        defaultSort="name"
        actions={[
          {
            label: "View details",
            onClick: (row) => navigate(`/enterprise/zones/${row.id}`),
          },
          {
            label: "Edit",
            onClick: (row) => openForm(row),
          },
          {
            label: "Deactivate",
            danger: true,
            hidden: (row) => row.status !== "Active",
            onClick: setStatusZone,
          },
          {
            label: "Activate",
            hidden: (row) => row.status === "Active",
            onClick: setStatusZone,
          },
        ]}
      />

      <Modal
        open={form !== null}
        title={form === "add" ? "Add zone" : "Edit zone"}
        onClose={closeForm}
        closeOnBackdrop={!saving}
        size="lg"
      >
        {form && (
          <form
            key={form === "add" ? "add" : form.id}
            className="enterprise-detail"
            onSubmit={saveZone}
          >
            <fieldset
              disabled={saving}
              style={{
                border: 0,
                padding: 0,
                margin: 0,
                minWidth: 0,
              }}
              className="enterprise-detail"
            >
              <h3>Zone information</h3>

              <Input
                label="Zone name"
                name="name"
                required
                minLength={2}
                maxLength={150}
                defaultValue={selectedZone?.name}
              />

              <ZoneLocationPicker
                position={position}
                disabled={saving}
                getManualEditVersion={() => manualLocationVersion.current}
                onPositionChange={({ lat, lng }) => {
                  setLocationFields({
                    ...emptyLocation,
                    latitude: String(lat),
                    longitude: String(lng),
                  });
                }}
                onAddressChange={(address) => {
                  setLocationFields((current) => ({ ...current, ...address }));
                }}
              />

              <div className="enterprise-fields">
                <Input
                  label="Location"
                  name="location"
                  required
                  maxLength={250}
                  value={locationFields.location}
                  onChange={(event) => updateLocationField("location", event.target.value)}
                />

                <Input
                  label="Pincode"
                  name="pincode"
                  required
                  pattern="[0-9]{6}"
                  inputMode="numeric"
                  maxLength={6}
                  value={locationFields.pincode}
                  onChange={(event) => updateLocationField("pincode", event.target.value)}
                />
              </div>

              <Input
                label="Description"
                name="description"
                required
                maxLength={1000}
                defaultValue={selectedZone?.description}
              />

              <div className="enterprise-fields">
                <Input
                  label="Latitude"
                  name="latitude"
                  type="number"
                  step="any"
                  min={-90}
                  max={90}
                  required
                  value={locationFields.latitude}
                  onChange={(event) => updateLocationField("latitude", event.target.value)}
                  helperText="Between -90 and 90"
                />

                <Input
                  label="Longitude"
                  name="longitude"
                  type="number"
                  step="any"
                  min={-180}
                  max={180}
                  required
                  value={locationFields.longitude}
                  onChange={(event) => updateLocationField("longitude", event.target.value)}
                  helperText="Between -180 and 180"
                />
              </div>

              {form === "add" ? (
                <>
                  <h3>Administrator information</h3>

                  <Input
                    label="Administrator name"
                    name="adminName"
                    required
                    minLength={2}
                    maxLength={150}
                  />

                  <Input
                    label="Administrator email"
                    name="adminEmail"
                    type="email"
                    required
                    maxLength={254}
                  />

                  <Input
                    label="Administrator phone"
                    name="adminPhone"
                    type="tel"
                    required
                    pattern={"\\+?[0-9]{7,15}"}
                    maxLength={16}
                  />

                  <p className="form-helper">
                    A new administrator account will be created automatically.
                    Login credentials will be sent by email.
                  </p>
                </>
              ) : (
                <Input
                  label="Assigned administrator"
                  value={selectedZone?.adminName ?? ""}
                  readOnly
                />
              )}
            </fieldset>

            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}

            <div className="enterprise-fields">
              <Button variant="secondary" disabled={saving} onClick={closeForm}>
                Cancel
              </Button>

              <Button type="submit" loading={saving}>
                {form === "add" ? "Create zone" : "Save changes"}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={statusZone !== null}
        title={
          statusZone?.status === "Active" ? "Deactivate zone" : "Activate zone"
        }
        danger={statusZone?.status === "Active"}
        loading={statusSaving}
        confirmLabel={
          statusZone?.status === "Active" ? "Deactivate" : "Activate"
        }
        message={
          statusZone?.status === "Active"
            ? `Deactivate ${statusZone.name}? This will deactivate ${statusZone.activeMeters} active meters out of ${statusZone.totalMeters} total meters and block access for users in this zone.`
            : `Activate ${statusZone?.name ?? ""}? Previously deactivated meters will remain deactivated.`
        }
        onCancel={() => {
          if (!statusSaving) {
            setStatusZone(null);
          }
        }}
        onConfirm={() => {
          void confirmStatusChange();
        }}
      />
    </div>
  );
}
