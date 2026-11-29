import { useState } from "react";

import { useForm } from "react-hook-form";

import type { SubmitHandler } from "react-hook-form";

import { Link, useNavigate } from "react-router-dom";

import { ArrowLeft, MailCheck, Send } from "lucide-react";

import { Input, Button } from "../../../shared/components";

import AuthLayout from "../components/AuthLayout";

import AuthSuccess from "../components/AuthSuccess";

import type { ForgotPasswordFormData } from "../types/auth";

import { emailRules } from "../utils/validation";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const [resent, setResent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    defaultValues: {
      email: "",
    },
    mode: "onBlur",
  });

  const onSubmit: SubmitHandler<ForgotPasswordFormData> = (data) => {
    setSubmittedEmail(data.email);
    setResent(false);
  };

  if (submittedEmail !== null) {
    return (
      <AuthLayout title="Check your email">
        <AuthSuccess
          title="Reset request submitted"
          description={`A password reset request for ${submittedEmail} has been simulated. No actual email has been sent.`}
          icon={<MailCheck size={38} />}
        >
          <Button variant="secondary" onClick={() => setResent(true)}>
            Resend email
          </Button>

          {resent && <p role="status">Reset email request simulated again.</p>}

          <Button onClick={() => navigate("/login")}>Back to login</Button>

          <Link to="/reset-password/demo-token" className="auth-link">
            Open demo reset link
          </Link>

          <Button
            variant="ghost"
            onClick={() => {
              setSubmittedEmail(null);
              setResent(false);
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
          error={errors.email?.message}
          {...register("email", emailRules)}
        />

        <Button type="submit" icon={<Send size={18} />}>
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
