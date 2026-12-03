import { useForm, useWatch } from "react-hook-form";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../../../features/auth/context/useAuth";

import { changePassword } from "../../services/settingsService";

import { getApiError } from "../../../services/apiError";

import type { SubmitHandler } from "react-hook-form";

import { ShieldCheck, CheckCircle2, Circle } from "lucide-react";

import { PasswordInput, Button } from "../../components";

import type { SecurityFormData } from "../types/profile";

import { resetPasswordRules } from "../../../features/auth/utils/validation";
import { useToast } from "../../toast/useToast";

export default function ProfileSecurity() {
  const { showToast } = useToast();
  const { logout } = useAuth();

  const navigate = useNavigate();

  const {
    register,
    control,
    handleSubmit,
    getValues,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SecurityFormData>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const newPassword = useWatch({
    control,
    name: "newPassword",
  });

  const rules = [
    {
      label: "At least 8 characters",
      valid: newPassword.length >= 8,
    },
    {
      label: "One uppercase letter",
      valid: /[A-Z]/.test(newPassword),
    },
    {
      label: "One lowercase letter",
      valid: /[a-z]/.test(newPassword),
    },
    {
      label: "One number",
      valid: /\d/.test(newPassword),
    },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9\s]/.test(newPassword),
    },
  ];

  const onSubmit: SubmitHandler<SecurityFormData> = async (data) => {
    try {
      const result = await changePassword(data);

      reset();

      showToast(result.message, "success");

      logout();

      navigate("/login", {
        replace: true,
        state: null,
      });
    } catch (error) {
      const message = getApiError(error, "Unable to change password.");

      setError("root", { message });

      showToast(message, "error");
    }
  };

  return (
    <div className="profile-section">
      <div className="profile-section-heading">
        <h2>Change password</h2>

        <p>Choose a strong password for your account.</p>
      </div>

      <form
        className="profile-form profile-security-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <PasswordInput
          label="Current password"
          disabled={isSubmitting}
          placeholder="Enter current password"
          autoComplete="current-password"
          required
          error={errors.currentPassword?.message}
          {...register("currentPassword", {
            required: "Current password is required",

            deps: ["newPassword"],
          })}
        />

        <PasswordInput
          label="New password"
          disabled={isSubmitting}
          placeholder="Enter new password"
          autoComplete="new-password"
          required
          error={errors.newPassword?.message}
          {...register("newPassword", {
            ...resetPasswordRules,

            validate: {
              ...resetPasswordRules.validate,

              different: (value) =>
                value !== getValues("currentPassword") ||
                "New password must be different",
            },

            deps: ["confirmPassword"],
          })}
        />

        <div className="profile-password-rules">
          {rules.map((rule) => (
            <div
              key={rule.label}
              className={`profile-password-rule ${
                rule.valid ? "profile-rule-valid" : ""
              }`}
            >
              {rule.valid ? <CheckCircle2 size={16} /> : <Circle size={16} />}

              {rule.label}
            </div>
          ))}
        </div>

        <PasswordInput
          label="Confirm new password"
          placeholder="Confirm new password"
          disabled={isSubmitting}
          autoComplete="new-password"
          required
          error={errors.confirmPassword?.message}
          {...register("confirmPassword", {
            required: "Confirm your new password",

            validate: (value) =>
              value === getValues("newPassword") || "Passwords do not match",
          })}
        />

        <div className="profile-note">
          Changing your password invalidates existing sessions. You will need to
          sign in again.
        </div>

        {errors.root?.message && (
          <p className="form-error" role="alert">
            {errors.root.message}
          </p>
        )}

        <div className="profile-form-actions">
          <Button variant="secondary" onClick={() => reset()}>
            Reset
          </Button>

          <Button
            type="submit"
            loading={isSubmitting}
            icon={<ShieldCheck size={18} />}
          >
            Change password
          </Button>
        </div>
      </form>
    </div>
  );
}
