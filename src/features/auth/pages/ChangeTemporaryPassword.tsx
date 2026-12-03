import { useNavigate } from "react-router-dom";

import AuthLayout from "../components/AuthLayout";

import { useAuth } from "../context/useAuth";

import { Button } from "../../../shared/components";

import ProfileSecurity from "../../../shared/profile/components/ProfileSecurity";

import "../../../shared/profile/profile.css";

export default function ChangeTemporaryPassword() {
  const { logout } = useAuth();

  const navigate = useNavigate();

  return (
    <AuthLayout
      title="Secure your account"
      subtitle="Change your temporary password before accessing MDMS."
    >
      <ProfileSecurity />

      <Button
        variant="secondary"
        onClick={() => {
          logout();

          navigate("/login", {
            replace: true,
            state: null,
          });
        }}
      >
        Sign out
      </Button>
    </AuthLayout>
  );
}
