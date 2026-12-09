import axios from "axios";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ReactNode } from "react";

import { useAuth } from "../../features/auth/context/useAuth";

import { getAccessToken } from "../../features/auth/utils/sessionStorage";

import { PermissionContext } from "./PermissionContext";

import { PERMISSIONS_CHANGED } from "./permissions";

import type { PermissionKey } from "./permissions";

import { getMyPermissions } from "./permissionService";

interface PermissionState {
  token: string | null;

  values: PermissionKey[];

  loading: boolean;

  error: string | null;
}

const INITIAL_STATE: PermissionState = {
  token: null,

  values: [],

  loading: true,

  error: null,
};

export default function PermissionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { session } = useAuth();

  const token = session ? getAccessToken() : null;

  const [state, setState] = useState<PermissionState>(INITIAL_STATE);

  const activeRequest = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    if (!token) {
      return;
    }

    activeRequest.current?.abort();

    const controller = new AbortController();

    activeRequest.current = controller;

    try {
      const values = await getMyPermissions(controller.signal);

      if (controller.signal.aborted || getAccessToken() !== token) {
        return;
      }

      setState((previous) => {
        const unchanged =
          previous.token === token &&
          !previous.loading &&
          !previous.error &&
          previous.values.length === values.length &&
          values.every((value) => previous.values.includes(value));

        return unchanged
          ? previous
          : {
              token,
              values,
              loading: false,
              error: null,
            };
      });
    } catch (error) {
      if (controller.signal.aborted || getAccessToken() !== token) {
        return;
      }

      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      const transient = axios.isAxiosError(error)
        && (status === undefined || status === 429 || status >= 500);

      setState((previous) => {
        // Keep the last successful permissions for this session during a temporary outage.
        // The API still authorizes each request independently.
        if (transient && previous.token === token && !previous.error) {
          return previous;
        }

        return {
          token,
          values: [],
          loading: false,
          error: "Unable to load account permissions.",
        };
      });
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      return;
    }

    const onChanged = () => {
      void refresh();
    };

    const onVisibilityChanged = () => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    };

    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();

    const timer = window.setInterval(() => void refresh(), 15000);

    window.addEventListener(PERMISSIONS_CHANGED, onChanged);

    document.addEventListener("visibilitychange", onVisibilityChanged);

    return () => {
      activeRequest.current?.abort();

      window.clearInterval(timer);

      window.removeEventListener(PERMISSIONS_CHANGED, onChanged);

      document.removeEventListener("visibilitychange", onVisibilityChanged);
    };
  }, [token, refresh]);

  const current = token && state.token === token ? state : INITIAL_STATE;

  const contextValue = useMemo(
    () => ({
      loading: Boolean(token) && current.loading,
      error: current.error,
      can: (permission: PermissionKey) =>
        Boolean(
          token &&
            !current.loading &&
            !current.error &&
            current.values.includes(permission),
        ),
      refresh,
    }),
    [token, current.loading, current.error, current.values, refresh],
  );

  return (
    <PermissionContext.Provider
      value={contextValue}
    >
      {children}
    </PermissionContext.Provider>
  );
}
