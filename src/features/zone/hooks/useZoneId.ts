import { useCallback } from "react";

import { useAuth } from
  "../../auth/context/useAuth";

import { useFetch } from
  "../../../shared/hooks/useFetch";

import { getConsumer } from
  "../../end-user/services/consumerService";

export function useZoneId() {
  const { session } = useAuth();

  const userId = session?.userId ?? "";

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      getConsumer(userId, signal),
    [userId]
  );

  const query = useFetch(
    fetcher,
    Boolean(userId)
  );

  return {
    zoneId: query.data?.zoneId ?? "",
    loading: query.loading,
    error: query.error,
  };
}