import { Link } from "react-router-dom";

import AuthLayout from "./AuthLayout";

export default function PasswordResetUnavailable() {
  return (
    <AuthLayout
      title="Password reset"
      subtitle="Password recovery is not available yet."
    >
      <div className="auth-form">
        <p>
          Please contact your administrator if you need help accessing your
          account.
        </p>

        <Link to="/login" className="auth-link">
          Back to login
        </Link>
      </div>
    </AuthLayout>
  );
}
