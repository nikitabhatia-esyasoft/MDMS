import {
  ShieldAlert,
  ArrowLeft,
  Home,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
  Button,
  UtilityPage,
} from "../components";

import { useAuth } from
  "../../features/auth/context/useAuth";

import { getDashboardPath } from
  "../utils/navigation";

export default function AccessDenied() {
  const navigate = useNavigate();

  const { session } = useAuth();

  return (
    <UtilityPage
      code="403"
      title="Access denied"
      description="You do not have permission to access this resource. Contact your administrator if you believe this is an error."
      icon={<ShieldAlert size={44} />}
      actions={
        <>
          <Button
            variant="secondary"
            icon={<ArrowLeft size={18} />}
            onClick={() => navigate(-1)}
          >
            Go back
          </Button>

          <Button
            icon={<Home size={18} />}
            onClick={() =>
              navigate(
                getDashboardPath(session?.role)
              )
            }
          >
            {session
              ? "Go to dashboard"
              : "Go to login"}
          </Button>
        </>
      }
    />
  );
}