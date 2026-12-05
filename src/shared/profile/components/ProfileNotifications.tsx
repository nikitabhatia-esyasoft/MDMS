import { useState } from "react";

import { Mail, Smartphone, Save } from "lucide-react";

import { useTranslation } from "react-i18next";

import SmsTestButton from "./SmsTestButton";

import { Toggle, Button } from "../../components";

import type { NotificationPreferences } from "../types/profile";

import { useToast } from "../../toast/useToast";
import { getApiError } from "../../../services/apiError";

import { updateNotificationPreferences } from "../../services/settingsService";

interface Props {
  preferences?: NotificationPreferences;
  onSaved: () => void;
}

export default function ProfileNotifications({ preferences, onSaved }: Props) {
  const { showToast } = useToast();

  const initial = preferences ?? {
    email: true,
    sms: false,
  };

  const [settings, setSettings] = useState<NotificationPreferences>(initial);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const { t } = useTranslation();

  const isDirty =
    settings.email !== initial.email || settings.sms !== initial.sms;

  async function handleSave() {
    if (saving) return;

    setSaving(true);
    setError("");

    try {
      const result = await updateNotificationPreferences(settings);

      showToast(result.message, "success");

      onSaved();
    } catch (error) {
      const message = getApiError(error, "Unable to save preferences.");

      setError(message);

      showToast(message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="profile-section">
      <div className="profile-section-heading">
        <h2>Notification preferences</h2>

        <p>Choose how to receive account updates.</p>
      </div>

      <div className="notification-settings">
        <div className="notification-setting">
          <div className="notification-setting-icon">
            <Mail size={22} />
          </div>

          <div className="notification-setting-content">
            <Toggle
              label="Email notifications"
              description="Receive billing and account updates by email."
              checked={settings.email}
              disabled={saving}
              onChange={(email) =>
                setSettings((previous) => ({
                  ...previous,
                  email,
                }))
              }
            />
          </div>
        </div>

        <div className="notification-setting">
          <div className="notification-setting-icon">
            <Smartphone size={22} />
          </div>

          <div className="notification-setting-content">
            <Toggle
              label="SMS notifications"
              description="Receive important service updates by SMS."
              checked={settings.sms}
              disabled={saving}
              onChange={(sms) =>
                setSettings((previous) => ({
                  ...previous,
                  sms,
                }))
              }
            />
          </div>
        </div>
      </div>

      <div className="profile-note">
        {t(
          "SMS notifications require an enabled gateway and an approved mobile number.",
        )}
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="profile-form-actions">
        <Button
          variant="secondary"
          disabled={!isDirty || saving}
          onClick={() => setSettings(initial)}
        >
          Reset
        </Button>

        <Button
          disabled={!isDirty}
          loading={saving}
          icon={<Save size={16} />}
          onClick={() => void handleSave()}
        >
          Save preferences
        </Button>
      </div>
      <SmsTestButton />
    </div>
  );
}
