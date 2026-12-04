import { Clock, LogIn } from "lucide-react";

import { useNavigate } from "react-router-dom";

import { Button, UtilityPage } from "../components";

export default function SessionExpired() {
  const navigate = useNavigate();

  return (
    <UtilityPage
      title="Session expired"
      description="Your session has ended due to inactivity, token expiration or a change to your account. Please sign in again to continue."
      icon={<Clock size={44} />}
      actions={
        <Button
          icon={<LogIn size={18} />}
          onClick={() =>
            navigate("/login", {
              replace: true,
            })
          }
        >
          Sign in again
        </Button>
      }
    />
  );
}
