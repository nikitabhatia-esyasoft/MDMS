import { useCallback } from "react";

import { useDemoIdentity } from
  "../../auth/context/useDemoIdentity";

import { useFetch } from
  "../../../shared/hooks/useFetch";

import { getConsumer } from
  "../../end-user/services/consumerService";

export function useZoneId() {
  const { userId } = useDemoIdentity("zone");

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