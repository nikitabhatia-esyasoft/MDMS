import type { ReactNode } from "react";

import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../context/useAuth";

import { Loader } from "../../../shared/components";

interface ProtectedRouteProps {
  children: ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { session, isLoggedIn, isLoading, sessionExpired } = useAuth();

  const location = useLocation();

  if (isLoading) {
    return <Loader fullPage message="Restoring your session..." />;
  }

  if (!isLoggedIn && sessionExpired) {
    return <Navigate to="/session-expired" replace />;
  }

  if (!isLoggedIn) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname + location.search + location.hash,
        }}
      />
    );
  }

  if (session?.mustChangePassword && location.pathname !== "/change-password") {
    return <Navigate to="/change-password" replace />;
  }

  return <>{children}</>;
}
