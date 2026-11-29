import { useState } from "react";

import { useForm, Controller } from "react-hook-form";

import type { SubmitHandler } from "react-hook-form";

import { Link, useNavigate } from "react-router-dom";

import { LogIn } from "lucide-react";

import { Input, PasswordInput, Button } from "../../../shared/components";

import AuthLayout from "../components/AuthLayout";

import RoleSelector from "../components/RoleSelector";

import { useAuth } from "../context/useAuth";

import type { LoginFormData } from "../types/auth";

import type { Role } from "../../../shared/types/role";

import { emailRules, loginPasswordRules } from "../utils/validation";

const demoEmails: Record<Role, string> = {
  user: "customer1@mdms.example",
  zone: "zone1@mdms.example",
  enterprise: "enterprise@mdms.example",
};

export default function Login() {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [serverError, setServerError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    defaultValues: {
      email: demoEmails.user,
      password: "",
      rememberMe: false,
      role: "user",
    },

    mode: "onBlur",
  });

  const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
    setServerError("");

    try {
      const session = await login(data.role, data.rememberMe);

      navigate(`/${session.role}/dashboard`, { replace: true });
    } catch {
      setServerError(
        "Unable to sign in. Make sure the mock server is running.",
      );
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your MDMS account.">
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Controller
          name="role"
          control={control}
          render={({ field }) => (
            <RoleSelector
              value={field.value}
              disabled={isSubmitting}
              onChange={(role) => {
                field.onChange(role);

                setValue("email", demoEmails[role], {
                  shouldValidate: true,
                  shouldDirty: true,
                });

                setServerError("");
              }}
            />
          )}
        />

        <Input
          label="Email address"
          type="email"
          placeholder="Enter your email"
          autoComplete="email"
          required
          disabled={isSubmitting}
          error={errors.email?.message}
          {...register("email", emailRules)}
        />

        <PasswordInput
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          disabled={isSubmitting}
          error={errors.password?.message}
          {...register("password", loginPasswordRules)}
        />

        <div className="auth-options">
          <label className="auth-checkbox">
            <input
              type="checkbox"
              disabled={isSubmitting}
              {...register("rememberMe")}
            />
            Remember me
          </label>

          <Link className="auth-link" to="/forgot-password">
            Forgot password?
          </Link>
        </div>

        {serverError && (
          <div className="auth-error" role="alert">
            {serverError}
          </div>
        )}

        <Button type="submit" loading={isSubmitting} icon={<LogIn size={18} />}>
          Sign in
        </Button>

        <div className="auth-demo-note">
          <strong>Phase 1 demonstration</strong>

          <p>
            Select a role and enter any non-empty sample password. Real
            credentials are not verified.
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}
