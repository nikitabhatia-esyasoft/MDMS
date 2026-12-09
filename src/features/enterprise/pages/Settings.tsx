import { useState } from "react";

import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  Button,
  EmptyState,
  Input,
  Select,
  PageHeader,
  Skeleton,
  Toggle,
} from "../../../shared/components";
import "../styles/permissions.css";

import { useFetch } from "../../../shared/hooks/useFetch";
import { useToast } from "../../../shared/toast/useToast";

import type { EnterpriseSettings } from "../../../shared/types/models";

import { getApiError } from "../../../services/apiError";

import { updateEnterpriseSettings } from "../../../shared/services/settingsService";

import { getEnterpriseSettings } from "../services/enterpriseService";

function SettingsForm({
  initial,
  onSaved,
}: {
  initial: EnterpriseSettings;
  onSaved: () => void;
}) {
  const { showToast } = useToast();

  const [email, setEmail] = useState(initial.emailNotifications);

  const [sms, setSms] = useState(initial.smsNotifications);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    const form = new FormData(event.currentTarget);

    const payload = {
      dataRetentionMonths: Number(form.get("dataRetentionMonths")),
      auditRetentionMonths: Number(form.get("auditRetentionMonths")),
      autoLogoutMinutes: Number(form.get("autoLogoutMinutes")),
      passwordResetExpiryMinutes: Number(
        form.get("passwordResetExpiryMinutes"),
      ),
      timezone: String(form.get("timezone") ?? "").trim(),
      language: String(form.get("language") ?? ""),
      currency: String(form.get("currency") ?? "")
        .trim()
        .toUpperCase(),
      emailNotifications: email,
      smsNotifications: sms,
    };

    setSaving(true);
    setError("");

    try {
      const result = await updateEnterpriseSettings(payload);

      showToast(result.message, "success");

      onSaved();
    } catch (error) {
      const message = getApiError(error, "Unable to save enterprise settings.");

      setError(message);

      showToast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="enterprise-page"
      onSubmit={save}
      onReset={() => {
        setEmail(initial.emailNotifications);
        setSms(initial.smsNotifications);
        setError("");
      }}
    >
      <fieldset
        disabled={saving}
        className="enterprise-page"
        style={{
          border: 0,
          padding: 0,
          margin: 0,
          minWidth: 0,
        }}
      >
        <section className="enterprise-panel">
          <h2>Retention and policies</h2>

          <div className="enterprise-fields">
            <Input
              label="Data retention (months)"
              name="dataRetentionMonths"
              type="number"
              min={1}
              max={1200}
              required
              defaultValue={initial.dataRetentionMonths}
            />

            <Input
              label="Audit log retention (months)"
              name="auditRetentionMonths"
              type="number"
              min={1}
              max={1200}
              required
              defaultValue={initial.auditRetentionMonths}
            />

            <Input
              label="Auto-logout (minutes)"
              name="autoLogoutMinutes"
              type="number"
              min={1}
              max={1440}
              required
              defaultValue={initial.autoLogoutMinutes}
            />

            <Input
              label="Password reset expiry (minutes)"
              name="passwordResetExpiryMinutes"
              type="number"
              min={1}
              max={120}
              required
              defaultValue={initial.passwordResetExpiryMinutes}
            />
          </div>
        </section>

        <section className="enterprise-panel">
          <h2>Localisation</h2>

          <div className="enterprise-fields">
            <Input
              label="Time zone"
              name="timezone"
              required
              maxLength={100}
              defaultValue={initial.timezone}
            />

            <Select
              label="Default language"
              name="language"
              required
              defaultValue={initial.language === "hi" ? "hi" : "en"}
              options={[
                {
                  label: "English",
                  value: "en",
                },
                {
                  label: "Hindi",
                  value: "hi",
                },
              ]}
            />

            <Input
              label="Billing currency"
              name="currency"
              required
              readOnly
              value="INR"
            />

            <small>
              Electricity tariffs and Razorpay payments are currently supported
              in Indian Rupees (INR).
            </small>
          </div>
        </section>

        <section className="enterprise-panel">
          <h2>Notification defaults</h2>

          <Toggle
            label="Email notifications"
            checked={email}
            onChange={setEmail}
            disabled={saving}
          />

          <Toggle
            label="SMS notifications"
            checked={sms}
            onChange={setSms}
            disabled={saving}
          />
        </section>
      </fieldset>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="enterprise-heading">
        <Button type="reset" variant="secondary" disabled={saving}>
          Reset
        </Button>

        <Button type="submit" loading={saving}>
          Save settings
        </Button>
      </div>
    </form>
  );
}

export default function Settings() {
  const query = useFetch(getEnterpriseSettings);

  return (
    <div className="enterprise-page">
      <PageHeader
        title="Settings & Configuration"
        subtitle="Manage organisation-wide policies and default preferences."
      />

      <Link to="/enterprise/permissions" className="permissions-secondary">
        Manage role permissions
      </Link>

      {query.loading ? (
        <Skeleton count={3} height={100} />
      ) : query.data ? (
        <SettingsForm
          key={query.data.id}
          initial={query.data}
          onSaved={query.refresh}
        />
      ) : (
        <EmptyState
          title="Settings unavailable"
          description={query.error}
          action={<Button onClick={query.refresh}>Retry</Button>}
        />
      )}
    </div>
  );
}
