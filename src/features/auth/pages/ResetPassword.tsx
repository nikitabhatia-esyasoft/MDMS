import { useState } from "react";

import { useForm, useWatch } from "react-hook-form";

import { useUiText } from "../../../shared/i18n/useUiText";

import type { SubmitHandler } from "react-hook-form";

import { Link, useNavigate, useParams } from "react-router-dom";

import { CheckCircle2, Circle, LockKeyhole } from "lucide-react";

import { PasswordInput, Button } from "../../../shared/components";

import { getApiError } from "../../../services/apiError";

import { useToast } from "../../../shared/toast/useToast";

import AuthLayout from "../components/AuthLayout";

import { useAuth } from "../context/useAuth";

import type { ResetPasswordFormData } from "../types/auth";

import { resetPasswordRules } from "../utils/validation";

import { resetPassword } from "../services/passwordRecoveryService";

export default function ResetPassword() {
  const tr = useUiText();

  const navigate = useNavigate();

  const { logout } = useAuth();

  const { showToast } = useToast();

  const { token } = useParams<{
    token: string;
  }>();

  const [serverError, setServerError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const password =
    useWatch({
      control,
      name: "password",
    }) ?? "";

  const passwordRules = [
    {
      label: "8 to 128 characters",
      valid: password.length >= 8 && password.length <= 128,
    },
    {
      label: "One uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter",
      valid: /[a-z]/.test(password),
    },
    {
      label: "One number",
      valid: /[0-9]/.test(password),
    },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9\s]/.test(password),
    },
  ];

  const onSubmit: SubmitHandler<ResetPasswordFormData> = async (data) => {
    if (!token) return;

    setServerError("");

    try {
      await resetPassword(token, data);

      reset();

      logout();

      showToast("Password reset successfully. Please sign in.", "success");

      navigate("/login", {
        replace: true,
        state: null,
      });
    } catch (error) {
      setServerError(
        getApiError(
          error,
          "Unable to reset your password. Request a new link.",
        ),
      );
    }
  };

  if (!token || !/^[A-Fa-f0-9]{64}$/.test(token)) {
    return (
      <AuthLayout
        title="Invalid reset link"
        subtitle="Request a new password reset link."
      >
        <Link to="/forgot-password" className="auth-link">
          Request another link
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset password"
      subtitle="Create a new password for your account."
    >
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <PasswordInput
          label="New password"
          placeholder="Enter new password"
          autoComplete="new-password"
          required
          disabled={isSubmitting}
          error={errors.password?.message}
          {...register("password", {
            ...resetPasswordRules,
            deps: ["confirmPassword"],
          })}
        />

        <div className="password-rules">
          {passwordRules.map((rule) => (
            <div
              key={rule.label}
              className={`password-rule ${
                rule.valid ? "password-rule-valid" : ""
              }`}
            >
              {rule.valid ? <CheckCircle2 size={16} /> : <Circle size={16} />}

              {tr(rule.label)}
            </div>
          ))}
        </div>

        <PasswordInput
          label="Confirm password"
          placeholder="Confirm new password"
          autoComplete="new-password"
          required
          disabled={isSubmitting}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword", {
            required: "Confirm your new password",

            validate: (value) =>
              value === getValues("password") || "Passwords do not match",
          })}
        />

        {serverError && (
          <div role="alert">
            <p className="form-error">{serverError}</p>

            <Link to="/forgot-password" className="auth-link">
              {tr("Request another link")}
            </Link>
          </div>
        )}

        <Button
          type="submit"
          loading={isSubmitting}
          icon={<LockKeyhole size={18} />}
        >
          Reset password
        </Button>

        <Link to="/login" className="auth-link" style={{ textAlign: "center" }}>
          Back to login
        </Link>
      </form>
    </AuthLayout>
  );
}
