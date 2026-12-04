import { useState } from "react";
import { useUiText } from "../../../shared/i18n/useUiText";

import { useForm } from "react-hook-form";

import type { SubmitHandler } from "react-hook-form";

import { Link, useNavigate } from "react-router-dom";

import { ArrowLeft, MailCheck, Send } from "lucide-react";

import { Input, Button } from "../../../shared/components";

import { getApiError } from "../../../services/apiError";

import AuthLayout from "../components/AuthLayout";

import AuthSuccess from "../components/AuthSuccess";

import type { ForgotPasswordFormData } from "../types/auth";

import { emailRules } from "../utils/validation";

import { forgotPassword } from "../services/passwordRecoveryService";

export default function ForgotPassword() {
  const tr = useUiText();
  const navigate = useNavigate();

  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const [serverError, setServerError] = useState("");

  const [resent, setResent] = useState(false);

  const [isResending, setIsResending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    defaultValues: {
      email: "",
    },
    mode: "onBlur",
  });

  const onSubmit: SubmitHandler<ForgotPasswordFormData> = async (data) => {
    setServerError("");
    setResent(false);

    try {
      await forgotPassword(data.email);

      setSubmittedEmail(data.email.trim());
    } catch (error) {
      setServerError(
        getApiError(error, "Unable to submit the request. Please try again."),
      );
    }
  };

  async function resendEmail() {
    if (!submittedEmail || isResending) return;

    setServerError("");
    setResent(false);
    setIsResending(true);

    try {
      await forgotPassword(submittedEmail);

      setResent(true);
    } catch (error) {
      setServerError(getApiError(error, "Unable to submit another request."));
    } finally {
      setIsResending(false);
    }
  }

  if (submittedEmail !== null) {
    return (
      <AuthLayout title="Check your email">
        <AuthSuccess
          title="Reset request submitted"
          description={
            "If an active account exists for " +
            submittedEmail +
            ", you will receive a password reset link. " +
            "Please check your inbox and spam folder."
          }
          icon={<MailCheck size={38} />}
        >
          <Button
            variant="secondary"
            loading={isResending}
            onClick={() => void resendEmail()}
          >
            Resend email
          </Button>

          {resent && (
            <p role="status">
              Request submitted. Please allow at least one minute between reset
              requests.
            </p>
          )}

          {serverError && (
            <p className="form-error" role="alert">
              {serverError}
            </p>
          )}

          <Button
            disabled={isResending}
            onClick={() =>
              navigate("/login", {
                replace: true,
                state: null,
              })
            }
          >
            {tr("Back to login")}
          </Button>

          <Button
            variant="ghost"
            disabled={isResending}
            onClick={() => {
              setSubmittedEmail(null);
              setResent(false);
              setServerError("");
            }}
          >
            Change email address
          </Button>
        </AuthSuccess>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your registered email address to request a password reset."
    >
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          label="Email address"
          type="email"
          placeholder="Enter your email"
          autoComplete="email"
          required
          disabled={isSubmitting}
          error={errors.email?.message}
          {...register("email", {
            ...emailRules,
            maxLength: {
              value: 254,
              message: "Email address is too long",
            },
          })}
        />

        {serverError && (
          <p className="form-error" role="alert">
            {tr(serverError)}
          </p>
        )}

        <Button type="submit" loading={isSubmitting} icon={<Send size={18} />}>
          Send reset link
        </Button>

        <Link
          to="/login"
          className="auth-link"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <ArrowLeft size={16} />
          Back to login
        </Link>
      </form>
    </AuthLayout>
  );
}
