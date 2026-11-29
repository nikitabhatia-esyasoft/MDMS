import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button, ConfirmDialog, Input, Modal, PageHeader, Select, StatusBadge } from "../../../shared/components";
import { useFetch } from "../../../shared/hooks/useFetch";
import type { Column } from "../../../shared/types/table";
import type { User, Zone } from "../../../shared/types/models";
import EnterpriseTable from "../components/EnterpriseTable";
import { getEnterpriseZones, getZoneAdmins } from "../services/enterpriseService";

const columns: Column<Zone>[] = [
  { id: "id", header: "Zone ID", accessor: "id", sortable: true },
  { id: "name", header: "Zone name", accessor: "name", sortable: true },
  { id: "admin", header: "Assigned admin", accessor: "adminName" },
  { id: "meters", header: "Total meters", accessor: "totalMeters", align: "right", sortable: true },
  { id: "status", header: "Status", render: row => <StatusBadge status={row.status} /> },
];

function ZoneForm({ zone, admins, error }: { zone: Zone | null; admins: User[]; error?: string }) {
  const [nameError, setNameError] = useState("");
  const [validated, setValidated] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (String(data.get("name")).trim().length < 2 || !String(data.get("location")).trim() || !String(data.get("description")).trim()) {
      setNameError("Enter a zone name, location and description.");
      return;
    }
    setNameError("");
    setValidated(true);
  }
  return <form className="enterprise-detail" onSubmit={submit} onChange={() => setValidated(false)}>
    <Input label="Zone name" name="name" required minLength={2} defaultValue={zone?.name} />
    <Select label="Assigned admin" name="adminId" required defaultValue={zone?.adminId ?? ""} error={error} options={[
      { label: "Select an administrator", value: "" }, ...admins.map(admin => ({ label: admin.name, value: admin.id })),
    ]} />
    <div className="enterprise-fields">
      <Input label="Location" name="location" required defaultValue={zone?.location} />
      <Input label="Pincode" name="pincode" required pattern="[0-9]{6}" inputMode="numeric" defaultValue={zone?.pincode} helperText="Enter a six-digit pincode." />
    </div>
    <Input label="Description" name="description" required defaultValue={zone?.description} />
    {nameError && <p role="alert" className="form-error">{nameError}</p>}
    <Button type="submit">Validate zone</Button>
    {validated && <p role="status">Zone details validated for this demo.</p>}
  </form>;
}

export default function ZoneManagement() {
  const navigate = useNavigate();
  const admins = useFetch(getZoneAdmins);
  const [form, setForm] = useState<Zone | "add" | null>(null);
  const [statusZone, setStatusZone] = useState<Zone | null>(null);
  const [notice, setNotice] = useState("");
  return <div className="enterprise-page">
    <PageHeader title="Zone Management" subtitle="Browse service zones and their assigned administrators." actions={<Button onClick={() => setForm("add")}>Add zone</Button>} />
    {notice && <p role="status" className="enterprise-panel">{notice}</p>}
    <EnterpriseTable load={getEnterpriseZones} columns={columns} searchField="name" actions={[
      { label: "View details", onClick: row => navigate(`/enterprise/zones/${row.id}`) },
      { label: "Edit", onClick: setForm },
      { label: "Deactivate", danger: true, hidden: row => row.status !== "Active", onClick: setStatusZone },
      { label: "Activate", hidden: row => row.status === "Active", onClick: setStatusZone },
    ]} />
    <Modal open={form !== null} title={form === "add" ? "Add zone" : "Edit zone"} onClose={() => setForm(null)}>
      {form && <ZoneForm key={form === "add" ? form : form.id} zone={form === "add" ? null : form} admins={admins.data ?? []} error={admins.error || undefined} />}
    </Modal>
    <ConfirmDialog open={!!statusZone} title={statusZone?.status === "Active" ? "Deactivate zone" : "Activate zone"}
      danger={statusZone?.status === "Active"} message="Preview this status change for the selected zone."
      onCancel={() => setStatusZone(null)} onConfirm={() => { setNotice("Zone status change previewed."); setStatusZone(null); }} />
  </div>;
}
