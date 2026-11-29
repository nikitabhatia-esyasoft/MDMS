import {
  useEffect,
  useState,
} from "react";

import {
  Mail,
  Smartphone,
  Save,
} from "lucide-react";

import {
  Toggle,
  Button,
} from "../../components";

import type {
  NotificationPreferences,
} from "../types/profile";
import { useToast } from "../../toast/useToast";

interface ProfileNotificationsProps {
  preferences?: NotificationPreferences;
}

const defaultPreferences:
  NotificationPreferences = {
    email: true,
    sms: false,
  };

export default function ProfileNotifications({
  preferences,
}: ProfileNotificationsProps) {
  const { showToast } = useToast();

  const initialPreferences =
    preferences ?? defaultPreferences;

  const [settings, setSettings] =
    useState<NotificationPreferences>(
      initialPreferences
    );

  useEffect(() => {

    async function helper(){
        await setSettings(
      preferences ?? defaultPreferences
    );
    }
    helper();
    
  }, [preferences]);

  const isDirty =
    settings.email !==
      initialPreferences.email ||
    settings.sms !==
      initialPreferences.sms;

  function updatePreference(
    key: keyof NotificationPreferences,
    value: boolean
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function handleSave() {
    showToast(
      "Notification preferences previewed. Changes are not saved in Phase 1.",
      "success"
    );
  }

  function handleReset() {
    setSettings({
      ...initialPreferences,
    });
  }

  return (
    <div className="profile-section">

      <div className="profile-section-heading">
        <h2>Notification preferences</h2>

        <p>
          Choose how you would like to
          receive account updates.
        </p>
      </div>

      <div className="notification-settings">

        <div className="notification-setting">

          <div className="notification-setting-icon">
            <Mail size={22} />
          </div>

          <div className="notification-setting-content">

            <Toggle
              label="Email notifications"
              description="Receive billing updates, account information and important alerts by email."
              checked={settings.email}
              onChange={(value) =>
                updatePreference("email", value)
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
              description="Receive payment reminders and important service updates by SMS."
              checked={settings.sms}
              onChange={(value) =>
                updatePreference("sms", value)
              }
            />

          </div>

        </div>

      </div>

      <div className="profile-note">
        These preferences are for demonstration
        only. No emails or SMS messages will
        be sent.
      </div>

      <div className="profile-form-actions">

        <Button
          variant="secondary"
          disabled={!isDirty}
          onClick={handleReset}
        >
          Reset
        </Button>

        <Button
          disabled={!isDirty}
          icon={<Save size={16} />}
          onClick={handleSave}
        >
          Save preferences
        </Button>

      </div>

    </div>
  );
}