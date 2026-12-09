import { useCallback, useEffect, useState } from "react";

export function useFetch<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  enabled = true,
  preserveDataOnRefresh = false,
) {
  const [data, setData] = useState<T | null>(null);

  const [loading, setLoading] = useState(enabled);

  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const controller = new AbortController();

    async function execute() {
      setLoading(true);
      setError("");
      if (!preserveDataOnRefresh) {
        setData(null);
      }

      try {
        const result = await fetcher(controller.signal);

        if (!controller.signal.aborted) {
          setData(result);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Unable to load data.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void execute();

    return () => {
      controller.abort();
    };
  }, [fetcher, enabled, refreshKey, preserveDataOnRefresh]);

  const refresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  return {
    data,
    loading,
    error,
    refresh,
  };
}

