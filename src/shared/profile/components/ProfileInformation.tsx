import { useEffect } from "react";

import { useForm } from "react-hook-form";

import type {
  SubmitHandler,
} from "react-hook-form";

import {
  Save,
  RotateCcw,
} from "lucide-react";

import {
  Input,
  Button,
} from "../../components";

import type {
  ProfileData,
  ProfileFormData,
} from "../types/profile";

import {
  emailRules,
} from "../../../features/auth/utils/validation";
import { useToast } from "../../toast/useToast";

interface ProfileInformationProps {
  profile: ProfileData;
}

function getFormValues(
  profile: ProfileData
): ProfileFormData {
  return {
    name: profile.name,
    email: profile.email,
    phone: profile.phone ?? "",
  };
}

export default function ProfileInformation({
  profile,
}: ProfileInformationProps) {
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: {
      errors,
      isDirty,
    },
  } = useForm<ProfileFormData>({
    defaultValues: getFormValues(profile),
    mode: "onBlur",
  });

  useEffect(() => {
    reset(getFormValues(profile));
  }, [profile, reset]);

  const onSubmit: SubmitHandler<
    ProfileFormData
  > = (data) => {
    reset(data);

    showToast(
      "Profile information validated. Changes are not saved in Phase 1.",
      "success"
    );
  };

  return (
    <div className="profile-section">

      <div className="profile-section-heading">
        <h2>Personal information</h2>

        <p>
          Manage your name and contact details.
        </p>
      </div>

      <form
        className="profile-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className="profile-form-grid">

          <Input
            label="Full name"
            required
            autoComplete="name"
            error={errors.name?.message}
            {...register("name", {
              required: "Full name is required",

              validate: (value) =>
                value.trim().length >= 2 ||
                "Enter at least 2 characters",

              maxLength: {
                value: 80,
                message:
                  "Name cannot exceed 80 characters",
              },
            })}
          />

          <Input
            label="Email address"
            type="email"
            required
            autoComplete="email"
            error={errors.email?.message}
            {...register("email", emailRules)}
          />

          <Input
            label="Phone number"
            type="tel"
            required
            autoComplete="tel"
            error={errors.phone?.message}
            {...register("phone", {
              required:
                "Phone number is required",

              validate: (value) =>
                /^\+?[0-9]{10,15}$/.test(
                  value.replace(/[\s-]/g, "")
                ) ||
                "Enter a valid phone number",
            })}
          />

          <Input
            label="User ID"
            value={profile.id}
            readOnly
          />

          <Input
            label="Account role"
            value={profile.role}
            readOnly
          />

          <Input
            label="Zone ID"
            value={profile.zoneId ?? "Not applicable"}
            readOnly
          />

        </div>

        <div className="profile-note">
          Changes are for demonstration only.
          No database records will be modified.
        </div>

        <div className="profile-form-actions">

          <Button
            variant="secondary"
            icon={<RotateCcw size={16} />}
            onClick={() =>
              reset(getFormValues(profile))
            }
          >
            Reset
          </Button>

          <Button
            type="submit"
            disabled={!isDirty}
            icon={<Save size={16} />}
          >
            Save changes
          </Button>

        </div>
      </form>

    </div>
  );
}