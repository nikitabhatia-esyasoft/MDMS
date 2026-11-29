import { useState } from "react";

import { useForm, useWatch } from "react-hook-form";

import type { SubmitHandler } from "react-hook-form";

import { Link, useNavigate, useParams } from "react-router-dom";

import { CheckCircle2, Circle, LockKeyhole } from "lucide-react";

import { PasswordInput, Button } from "../../../shared/components";

import AuthLayout from "../components/AuthLayout";

import AuthSuccess from "../components/AuthSuccess";

import type { ResetPasswordFormData } from "../types/auth";

import { resetPasswordRules } from "../utils/validation";

export default function ResetPassword() {
  const navigate = useNavigate();

  const { token } = useParams<{
    token: string;
  }>();

  const [completed, setCompleted] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    getValues,
    reset,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    mode: "onChange",
  });

  const password = useWatch({
    control,
    name: "password",
  });

  const passwordRules = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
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
      valid: /\d/.test(password),
    },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9\s]/.test(password),
    },
  ];

  const onSubmit: SubmitHandler<ResetPasswordFormData> = () => {
    reset();
    setCompleted(true);
  };

  if (!token) {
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

  if (completed) {
    return (
      <AuthLayout title="Password updated">
        <AuthSuccess
          title="Password reset completed"
          description="Your password reset has been simulated successfully. No stored credentials were changed."
        >
          <Button
            onClick={() =>
              navigate("/login", {
                replace: true,
              })
            }
          >
            Continue to login
          </Button>
        </AuthSuccess>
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

              {rule.label}
            </div>
          ))}
        </div>

        <PasswordInput
          label="Confirm password"
          placeholder="Confirm new password"
          autoComplete="new-password"
          required
          error={errors.confirmPassword?.message}
          {...register("confirmPassword", {
            required: "Confirm your new password",

            validate: (value) =>
              value === getValues("password") || "Passwords do not match",
          })}
        />

        <Button type="submit" icon={<LockKeyhole size={18} />}>
          Reset password
        </Button>

        <Link to="/login" className="auth-link" style={{ textAlign: "center" }}>
          Back to login
        </Link>
      </form>
    </AuthLayout>
  );
}
