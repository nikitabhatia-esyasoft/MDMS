import { useCallback, useEffect, useState } from "react";

import type { ReactNode } from "react";

import { AuthContext } from "./AuthContext";

import type { AuthSession, AuthUser } from "../types/auth";

import { getCurrentUser, loginUser } from "../services/authService";

import {
  clearCredential,
  getCredential,
  saveCredential,
  UNAUTHORIZED_EVENT,
} from "../utils/sessionStorage";

import { getApiError } from "../../../services/apiError";

interface AuthProviderProps {
  children: ReactNode;
}

function mapSession(user: AuthUser): AuthSession {
  if (
    user.role !== "user" &&
    user.role !== "zone" &&
    user.role !== "enterprise"
  ) {
    throw new Error("Invalid account role.");
  }

  if (user.status !== "Active") {
    throw new Error("This account is deactivated.");
  }

  if (user.role !== "enterprise" && !user.zoneId) {
    throw new Error("No zone is assigned to this account.");
  }

  return {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    zoneId: user.zoneId,
    mustChangePassword: user.mustChangePassword,
  };
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(null);

  const [isLoading, setIsLoading] = useState(() => getCredential() !== null);

  const [sessionError, setSessionError] = useState("");

  const logout = useCallback(() => {
    clearCredential();

    setSession(null);
    setSessionError("");
    setIsLoading(false);
  }, []);

  useEffect(() => {
    function handleUnauthorized() {
      logout();

      setSessionError("Your session is no longer valid. Please sign in again.");
    }

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);

    const controller = new AbortController();

    const storedCredential = getCredential();

    async function restoreSession() {
      if (!storedCredential) {
        return;
      }

      try {
        const user = await getCurrentUser(controller.signal);

        if (
          !controller.signal.aborted &&
          getCredential() === storedCredential
        ) {
          setSession(mapSession(user));
        }
      } catch (error) {
        if (
          !controller.signal.aborted &&
          getCredential() === storedCredential
        ) {
          logout();

          setSessionError(
            getApiError(
              error,
              "Unable to restore your session. Please sign in again.",
            ),
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();

    return () => {
      controller.abort();

      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, [logout]);

  useEffect(() => {
    if (!session) {
      return;
    }

    const currentCredential = getCredential();

    if (!currentCredential) {
      return;
    }

    const remaining = Date.parse(currentCredential.expiresAt) - Date.now();

    const timer = window.setTimeout(
      () => {
        if (getCredential() === currentCredential) {
          logout();

          setSessionError("Your session has expired. Please sign in again.");
        }
      },
      Math.max(0, remaining),
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [session, logout]);

  async function login(
    email: string,
    password: string,
    rememberMe: boolean,
  ): Promise<AuthSession> {
    setSessionError("");

    const response = await loginUser({
      email: email.trim(),
      password,
    });

    const newSession = mapSession(response.user);

    saveCredential(
      {
        accessToken: response.accessToken,
        expiresAt: response.expiresAt,
      },
      rememberMe,
    );

    setSession(newSession);
    setIsLoading(false);

    return newSession;
  }

  async function refreshSession() {
    const credential = getCredential();

    if (!credential) return;

    const user = await getCurrentUser();

    if (getCredential() === credential) {
      setSession(mapSession(user));
    }
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoggedIn: session !== null,
        isLoading,
        sessionError,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
