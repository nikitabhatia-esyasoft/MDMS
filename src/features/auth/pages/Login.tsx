import { useState } from "react";

import { useForm } from "react-hook-form";
import { useUiText } from "../../../shared/i18n/useUiText";

import type { SubmitHandler } from "react-hook-form";

import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import { LogIn } from "lucide-react";

import {
  Input,
  PasswordInput,
  Button,
  Loader,
} from "../../../shared/components";

import AuthLayout from "../components/AuthLayout";

import { useAuth } from "../context/useAuth";

import type { LoginFormData } from "../types/auth";

import { emailRules, loginPasswordRules } from "../utils/validation";

import { getLoginDestination } from "../utils/loginDestination";

import { getApiError } from "../../../services/apiError";

export default function Login() {
  const tr = useUiText();
  const navigate = useNavigate();

  const location = useLocation();

  const { login, session, isLoading, sessionError } = useAuth();

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },

    mode: "onBlur",
  });

  const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
    setServerError("");

    try {
      const authenticatedUser = await login(
        data.email,
        data.password,
        data.rememberMe,
      );

      const destination = getLoginDestination(
        authenticatedUser.role,
        location.state,
      );

      navigate(destination, {
        replace: true,
      });
    } catch (error) {
      setServerError(getApiError(error, "Unable to sign in."));
    }
  };

  if (isLoading) {
    return <Loader fullPage message="Restoring your session..." />;
  }

  if (session) {
    return (
      <Navigate
        to={getLoginDestination(session.role, location.state)}
        replace
      />
    );
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your MDMS account.">
      <form className="auth-form login-form" onSubmit={handleSubmit(onSubmit)} noValidate>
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
            {tr("Remember me")}
          </label>

          <Link className="auth-link" to="/forgot-password">
            {tr("Forgot password?")}
          </Link>
        </div>

        {(serverError || sessionError) && (
          <div className="auth-error" role="alert">
            {tr(serverError || sessionError)}
          </div>
        )}

        <Button type="submit" loading={isSubmitting} icon={<LogIn size={18} />}>
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
}
