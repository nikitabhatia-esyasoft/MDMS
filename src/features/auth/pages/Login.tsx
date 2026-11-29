import { useState } from "react";

import { useForm, Controller } from "react-hook-form";

import type { SubmitHandler } from "react-hook-form";

import { Link, useNavigate } from "react-router-dom";

import { ArrowRight, Building2, LogIn, MapPin, UserRound } from "lucide-react";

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

const demoWorkspaces = [
  { role: "enterprise", label: "Enterprise administration", description: "Oversee meters and alerts across zones", Icon: Building2 },
  { role: "zone", label: "Zone administration", description: "Manage meters and customers in one zone", Icon: MapPin },
  { role: "user", label: "Customer workspace", description: "View consumption and bills", Icon: UserRound },
] as const;

export default function Login() {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [demoRole, setDemoRole] = useState<Role | null>(null);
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

  async function openDemo(role: Role) {
    setDemoRole(role);
    setServerError("");
    try {
      const session = await login(role, false);
      navigate(`/${session.role}/dashboard`, { replace: true });
    } catch {
      setServerError("Unable to open the demo. Start JSON Server and retry.");
    } finally {
      setDemoRole(null);
    }
  }

  const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
    if (demoRole !== null) return;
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
              disabled={isSubmitting || demoRole !== null}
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

        <Button type="submit" disabled={demoRole !== null} loading={isSubmitting} icon={<LogIn size={18} />}>
          Sign in
        </Button>

      </form>

      <section className="auth-demo" aria-labelledby="auth-demo-title">
        <h2 id="auth-demo-title">Demo workspaces</h2>
        <p>Explore MDMS with sample data.</p>
        <div className="auth-demo-options">
          {demoWorkspaces.map(({ role, label, description, Icon }) => (
            <button
              key={role}
              type="button"
              className="auth-demo-option"
              disabled={isSubmitting || demoRole !== null}
              aria-busy={demoRole === role}
              onClick={() => void openDemo(role)}
            >
              <Icon className="auth-demo-icon" size={20} aria-hidden="true" />
              <span>
                <strong>{label}</strong>
                <small>{demoRole === role ? "Opening workspace..." : description}</small>
              </span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

    </AuthLayout>
  );
}
