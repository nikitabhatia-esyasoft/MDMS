import {
  useRouteError,
  isRouteErrorResponse,
  useNavigate,
} from "react-router-dom";

import {
  ServerCrash,
  RefreshCw,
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

export default function ServerError() {
  const error = useRouteError();

  const navigate = useNavigate();

  const { session } = useAuth();

  const status = isRouteErrorResponse(error)
    ? error.status
    : 500;

  const title = status === 404
    ? "Resource not found"
    : status === 403
      ? "Access denied"
      : "Something went wrong";

  const description = status === 404
    ? "The requested resource could not be found."
    : status === 403
      ? "You do not have permission to access this resource."
      : "An unexpected error occurred. Please try again.";

  return (
    <UtilityPage
      code={String(status)}
      title={title}
      description={description}
      icon={<ServerCrash size={44} />}
      actions={
        <>
          <Button
            variant="secondary"
            icon={<RefreshCw size={18} />}
            onClick={() =>
              window.location.reload()
            }
          >
            Try again
          </Button>

          <Button
            icon={<Home size={18} />}
            onClick={() =>
              navigate(
                getDashboardPath(session?.role),
                { replace: true }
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