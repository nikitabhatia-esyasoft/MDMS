import { useEffect, useState } from "react";

import type { ReactNode } from "react";

import { useAuth } from "../../features/auth/context/useAuth";

import { getAccessToken } from "../../features/auth/utils/sessionStorage";

import Loader from "../components/Loader";

import {
  DISPLAY_POLICY_CHANGED,
  getDisplayPolicy,
  normalizeDisplayPolicy,
  resetDisplayPolicy,
  setDisplayPolicy,
} from "./displayPolicy";

import { fetchDisplayPolicy } from "./displayPolicyService";

const REFRESH_INTERVAL = 30000;

interface Props {
  children: ReactNode;
}

export default function DisplayPolicyProvider({ children }: Props) {
  const { session } = useAuth();

  const token = session ? getAccessToken() : null;

  const [loadedToken, setLoadedToken] = useState<string | null>(null);

  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!token) {
      resetDisplayPolicy();

      return;
    }

    const controller = new AbortController();

    let disposed = false;

    let inProgress = false;

    async function refresh() {
      if (disposed || inProgress) {
        return;
      }

      inProgress = true;

      try {
        const response = await fetchDisplayPolicy(controller.signal);

        if (disposed || getAccessToken() !== token) {
          return;
        }

        const previous = getDisplayPolicy();

        const next = normalizeDisplayPolicy(response);

        const changed =
          previous.language !== next.language ||
          previous.timezone !== next.timezone ||
          previous.currency !== next.currency;

        setDisplayPolicy(next);

        if (changed) {
          setRevision((value) => value + 1);
        }
      } catch {
        if (!disposed && getAccessToken() === token) {
          console.warn("Display policy could not be refreshed.");
        }
      } finally {
        inProgress = false;

        if (!disposed && getAccessToken() === token) {
          setLoadedToken(token);
        }
      }
    }

    const handlePolicyChange = () => {
      void refresh();
    };

    window.addEventListener(DISPLAY_POLICY_CHANGED, handlePolicyChange);

    const timer = window.setInterval(() => void refresh(), REFRESH_INTERVAL);

    void refresh();

    return () => {
      disposed = true;

      controller.abort();

      window.clearInterval(timer);

      window.removeEventListener(DISPLAY_POLICY_CHANGED, handlePolicyChange);

      resetDisplayPolicy();
    };
  }, [token]);

  if (token && loadedToken !== token) {
    return <Loader fullPage message="Loading enterprise policies..." />;
  }

  return (
    <div
      style={{ display: "contents" }}
      key={`${token ? "authenticated" : "public"}-${revision}`}
    >
      {children}
    </div>
  );
}
