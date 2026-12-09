import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { getBulkCommandDetails, getBulkCommandReadError } from "../services/bulkCommandService";
import { isRequestTerminal } from "../utils/commandUtils";
import { useCommandHub } from "./useCommandHub";
import type { BulkCommandDetails } from "../types/bulkCommands";

export function useBulkCommandDetails(requestId: string) {
  const [data, setData] = useState<BulkCommandDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date | null>(null);
  const [terminal, setTerminal] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const refreshRef = useRef<() => void>(() => undefined);
  const revokeRef = useRef<() => void>(() => undefined);
  const refresh = useCallback(() => refreshRef.current(), []);
  const revokeAccess = useCallback(() => {
    revokeRef.current();
    setAccessDenied(true);
    setData(null);
    setError("You no longer have access to this request.");
    setLoading(false);
    setRefreshing(false);
  }, []);
  const connectionStatus = useCommandHub({
    requestId,
    enabled: !terminal && !accessDenied,
    onChanged: refresh,
    onAccessRevoked: revokeAccess,
  });
  const pollingInterval = connectionStatus === "connected" ? 15000 : 3000;
  const intervalRef = useRef(pollingInterval);
  useEffect(() => { intervalRef.current = pollingInterval; }, [pollingInterval]);

  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;
    let running = false;
    let refreshPending = false;
    let completed = false;
    let denied = false;
    let firstRequest = true;
    let timer: number | undefined;
    const clearTimer = () => { if (timer !== undefined) { window.clearTimeout(timer); timer = undefined; } };
    const scheduleNext = () => {
      clearTimer();
      if (!disposed && !completed && !denied)
        timer = window.setTimeout(() => void fetchDetails(), intervalRef.current);
    };
    async function fetchDetails() {
      if (disposed || denied) return;
      if (running) { refreshPending = true; return; }
      clearTimer();
      running = true;
      if (!firstRequest) setRefreshing(true);
      try {
        const response = await getBulkCommandDetails(requestId, controller.signal);
        if (disposed || denied || controller.signal.aborted) return;
        completed = isRequestTerminal(response.commands, response.summary.totalCommands);
        setData(response);
        setTerminal(completed);
        setError(null);
        setLastUpdatedAt(new Date());
      } catch (err) {
        if (disposed || denied || controller.signal.aborted) return;
        setError(getBulkCommandReadError(err));
        if (axios.isAxiosError(err)) {
          const status = err.response?.status;
          if (status === 401 || status === 403 || status === 404) {
            denied = true;
            setAccessDenied(true);
            setData(null);
          }
        }
      } finally {
        running = false;
        firstRequest = false;
        if (!disposed && !denied) {
          setLoading(false);
          setRefreshing(false);
          if (refreshPending) { refreshPending = false; void fetchDetails(); }
          else scheduleNext();
        } else if (!disposed) { setLoading(false); setRefreshing(false); }
      }
    }
    refreshRef.current = () => { void fetchDetails(); };
    revokeRef.current = () => { denied = true; refreshPending = false; clearTimer(); controller.abort(); };
    void fetchDetails();
    return () => {
      disposed = true;
      controller.abort();
      clearTimer();
      refreshRef.current = () => undefined;
      revokeRef.current = () => undefined;
    };
  }, [requestId]);

  useEffect(() => {
    if (connectionStatus === "polling" || connectionStatus === "reconnecting") refresh();
  }, [connectionStatus, refresh]);

  return {
    data, loading, refreshing, error, lastUpdatedAt, refresh, terminal, accessDenied,
    connectionStatus: accessDenied ? "denied" as const : connectionStatus,
  };
}
