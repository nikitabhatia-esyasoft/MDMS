import { useEffect, useRef, useState } from "react";
import { HubConnectionState, type HubConnection } from "@microsoft/signalr";
import { getAccessToken } from "../../auth/utils/sessionStorage";
import { createCommandHubConnection } from "../services/commandHubService";
import type { BulkCommandChangedEvent, CommandConnectionStatus } from "../types/commandEvents";

interface Options {
  requestId: string;
  enabled: boolean;
  onChanged: () => void;
  onAccessRevoked: () => void;
}

export function useCommandHub({ requestId, enabled, onChanged, onAccessRevoked }: Options): CommandConnectionStatus {
  const [status, setStatus] = useState<CommandConnectionStatus>(enabled ? "connecting" : "completed");
  const changedRef = useRef(onChanged);
  const revokedRef = useRef(onAccessRevoked);
  useEffect(() => {
    changedRef.current = onChanged;
    revokedRef.current = onAccessRevoked;
  }, [onChanged, onAccessRevoked]);

  useEffect(() => {
    if (!enabled) return;
    const token = getAccessToken();
    if (!token) return;

    let disposed = false;
    let denied = false;
    let starting = false;
    let retryTimer: number | undefined;
    const connection: HubConnection = createCommandHubConnection(token);

    const scheduleRetry = () => {
      if (disposed || denied || retryTimer !== undefined) return;
      retryTimer = window.setTimeout(() => {
        retryTimer = undefined;
        void start();
      }, 5000);
    };

    const subscribe = async () => {
      if (disposed || denied) return;
      try {
        await connection.invoke("SubscribeRequest", requestId);
        if (!disposed && !denied) { setStatus("connected"); changedRef.current(); }
      } catch {
        if (!disposed && !denied) {
          setStatus("polling");
          await connection.stop();
          scheduleRetry();
        }
      }
    };

    const start = async () => {
      if (disposed || denied || starting || connection.state !== HubConnectionState.Disconnected) return;
      starting = true;
      try {
        setStatus("connecting");
        await connection.start();
        if (disposed) { await connection.stop(); return; }
        await subscribe();
      } catch {
        if (!disposed && !denied) { setStatus("polling"); scheduleRetry(); }
      } finally { starting = false; }
    };

    connection.on("BulkCommandChanged", (event: BulkCommandChangedEvent) => {
      if (!disposed && !denied && event.requestId === requestId) changedRef.current();
    });
    connection.on("CommandAccessRevoked", (revokedRequestId: string) => {
      if (disposed || revokedRequestId !== requestId) return;
      denied = true;
      setStatus("denied");
      revokedRef.current();
      void connection.stop();
    });
    connection.onreconnecting(() => { if (!disposed && !denied) setStatus("reconnecting"); });
    connection.onreconnected(() => { if (!disposed && !denied) void subscribe(); });
    connection.onclose(() => {
      if (!disposed && !denied) { setStatus("polling"); scheduleRetry(); }
    });
    void start();

    return () => {
      disposed = true;
      if (retryTimer !== undefined) window.clearTimeout(retryTimer);
      connection.off("BulkCommandChanged");
      connection.off("CommandAccessRevoked");
      void connection.invoke("UnsubscribeRequest").catch(() => undefined)
        .finally(() => connection.stop().catch(() => undefined));
    };
  }, [requestId, enabled]);

  return !enabled ? "completed" : getAccessToken() ? status : "polling";
}
