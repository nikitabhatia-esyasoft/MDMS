import { createContext } from "react";

import type { AuthSession } from "../types/auth";

export interface AuthContextType {
  session: AuthSession | null;

  isLoggedIn: boolean;

  isLoading: boolean;

  sessionError: string;

  sessionExpired: boolean;

  refreshSession: () => Promise<void>;

  login: (
    email: string,
    password: string,
    rememberMe: boolean,
  ) => Promise<AuthSession>;

  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
