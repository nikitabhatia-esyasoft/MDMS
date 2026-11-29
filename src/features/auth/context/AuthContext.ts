import { createContext } from "react";

import type { AuthSession } from "../types/auth";

import type { Role } from "../../../shared/types/role";

export interface AuthContextType {
  session: AuthSession | null;

  isLoggedIn: boolean;

  login: (role: Role, rememberMe: boolean) => Promise<AuthSession>;

  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
