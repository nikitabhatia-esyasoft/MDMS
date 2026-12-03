import { Navigate, Outlet } from "react-router-dom";

import type { Role } from "../../../shared/types/role";

import { useAuth } from "../context/useAuth";

interface RoleGuardProps {
  role: Role;
}

export default function RoleGuard({ role }: RoleGuardProps) {
  const { session } = useAuth();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (session.role !== role) {
    return <Navigate to="/access-denied" replace />;
  }

  return <Outlet />;
}
