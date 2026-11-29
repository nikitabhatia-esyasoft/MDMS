import { useNavigate } from "react-router-dom";

import {
  FileSearch,
  ArrowLeft,
  Home,
} from "lucide-react";

import {
  Button,
  UtilityPage,
} from "../components";

import { useAuth } from
  "../../features/auth/context/useAuth";

import { getDashboardPath } from
  "../utils/navigation";

export default function NotFound() {
  const navigate = useNavigate();

  const { session } = useAuth();

  const destination =
    getDashboardPath(session?.role);

  return (
    <UtilityPage
      code="404"
      title="Page not found"
      description="The page you are looking for does not exist or may have been moved."
      icon={<FileSearch size={44} />}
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
              navigate(destination, {
                replace: true,
              })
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