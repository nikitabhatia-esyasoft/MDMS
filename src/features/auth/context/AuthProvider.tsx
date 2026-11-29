import { useState } from "react";

import type { ReactNode } from "react";

import { AuthContext } from "./AuthContext";

import type { AuthSession } from "../types/auth";

import type { Role } from "../../../shared/types/role";

import { getDemoUser } from "../services/authService";

const STORAGE_KEY = "mdms-session";

function isAuthSession(value: unknown): value is AuthSession {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const session = value as Record<string, unknown>;

  return (
    typeof session.userId === "string" &&
    typeof session.name === "string" &&
    typeof session.email === "string" &&
    (session.role === "user" ||
      session.role === "zone" ||
      session.role === "enterprise") &&
    (session.zoneId === null || typeof session.zoneId === "string")
  );
}

function getStoredSession(): AuthSession | null {
  try {
    const stored =
      sessionStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return null;
    }

    const parsed: unknown = JSON.parse(stored);

    return isAuthSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(getStoredSession);

  async function login(role: Role, rememberMe: boolean): Promise<AuthSession> {
    const user = await getDemoUser(role);

    const newSession: AuthSession = {
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      zoneId: user.zoneId,
    };

    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);

      const storage = rememberMe ? localStorage : sessionStorage;

      storage.setItem(STORAGE_KEY, JSON.stringify(newSession));

      sessionStorage.setItem("mdms-role", role);
    } catch {
      // Session remains available in React state.
    }

    setSession(newSession);

    return newSession;
  }

  function logout() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem("mdms-role");
    } catch {
      // Clear React state even if storage fails.
    }

    setSession(null);
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoggedIn: session !== null,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
