import { useForm, useWatch } from "react-hook-form";
import { Save, RotateCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Input, Button, PasswordInput } from "../../components";

import type { ProfileData, ProfileFormData } from "../types/profile";

import { emailRules } from "../../../features/auth/utils/validation";
import { useAuth } from "../../../features/auth/context/useAuth";
import { useToast } from "../../toast/useToast";
import { getApiError } from "../../../services/apiError";
import { updateProfile } from "../../services/settingsService";

interface Props {
  profile: ProfileData;
  onSaved: () => void;
}

type FormData = ProfileFormData & {
  currentPassword: string;
};

export default function ProfileInformation({ profile, onSaved }: Props) {
  const { showToast } = useToast();

  const { logout, refreshSession } = useAuth();

  const navigate = useNavigate();

  const initial: FormData = {
    name: profile.name,
    email: profile.email,
    phone: profile.phone ?? "",
    currentPassword: "",
  };

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<FormData>({
    defaultValues: initial,
    mode: "onBlur",
  });

  const email = useWatch({
    control,
    name: "email",
  });

  const emailChanged =
    email.trim().toLowerCase() !== profile.email.trim().toLowerCase();

  async function onSubmit(data: FormData) {
    let result;

    try {
      result = await updateProfile({
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone.replace(/[\s-]/g, ""),
        currentPassword: emailChanged ? data.currentPassword : undefined,
      });
    } catch (error) {
      const message = getApiError(error, "Unable to update profile.");

      setError("root", { message });

      showToast(message, "error");

      return;
    }

    showToast(result.message, "success");

    if (result.requiresLogin) {
      logout();

      navigate("/login", {
        replace: true,
        state: null,
      });

      return;
    }

    try {
      await refreshSession();
    } catch {
      showToast(
        "Profile saved, but session details could not be refreshed.",
        "warning",
      );
    }

    onSaved();
  }

  return (
    <div className="profile-section">
      <div className="profile-section-heading">
        <h2>Personal information</h2>
        <p>Manage your name and contact details.</p>
      </div>

      <form
        className="profile-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <fieldset
          disabled={isSubmitting}
          className="profile-form-grid"
          style={{
            border: 0,
            padding: 0,
            margin: 0,
            minWidth: 0,
          }}
        >
          <Input
            label="Full name"
            required
            autoComplete="name"
            error={errors.name?.message}
            {...register("name", {
              required: "Name is required",
              maxLength: 150,
              validate: (value) =>
                value.trim().length >= 2 || "Enter at least two characters",
            })}
          />

          <Input
            label="Email address"
            type="email"
            required
            autoComplete="email"
            error={errors.email?.message}
            {...register("email", {
              ...emailRules,
              maxLength: 254,
            })}
          />

          <Input
            label="Phone number"
            type="tel"
            required
            autoComplete="tel"
            error={errors.phone?.message}
            {...register("phone", {
              required: "Phone number is required",
              validate: (value) =>
                /^\+?[0-9]{7,15}$/.test(value.replace(/[\s-]/g, "")) ||
                "Enter a valid phone number",
            })}
          />

          <Input label="User ID" value={profile.id} readOnly />

          <Input label="Account role" value={profile.role} readOnly />

          <Input
            label="Zone ID"
            value={profile.zoneId ?? "Not applicable"}
            readOnly
          />

          {emailChanged && (
            <PasswordInput
              label="Confirm current password"
              autoComplete="current-password"
              required
              error={errors.currentPassword?.message}
              {...register("currentPassword", {
                validate: (value) =>
                  !emailChanged ||
                  Boolean(value) ||
                  "Confirm your current password",
              })}
            />
          )}
        </fieldset>

        {emailChanged && (
          <div className="profile-note">
            Changing your email requires signing in again using the new email
            address.
          </div>
        )}

        {errors.root?.message && (
          <p className="form-error" role="alert">
            {errors.root.message}
          </p>
        )}

        <div className="profile-form-actions">
          <Button
            variant="secondary"
            disabled={isSubmitting}
            icon={<RotateCcw size={16} />}
            onClick={() => reset(initial)}
          >
            Reset
          </Button>

          <Button
            type="submit"
            disabled={!isDirty}
            loading={isSubmitting}
            icon={<Save size={16} />}
          >
            Save changes
          </Button>
        </div>
      </form>
    </div>
  );
}
