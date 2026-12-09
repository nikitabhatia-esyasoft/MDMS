import {
  useEffect,
  useRef,
  useState,
} from "react";

import axios from "axios";

import {
  getBulkCommandDetails,
  getBulkCommandReadError,
} from "../services/bulkCommandService";

import {
  isRequestTerminal,
} from "../utils/commandUtils";

import type {
  BulkCommandDetails,
} from "../types/bulkCommands";

const POLLING_INTERVAL_MS = 3000;

export function useBulkCommandDetails(
  requestId: string,
) {
  const [data, setData] =
    useState<BulkCommandDetails | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [lastUpdatedAt, setLastUpdatedAt] =
    useState<Date | null>(null);

  const [refreshVersion, setRefreshVersion] =
    useState(0);

  const terminal = useRef(false);

  useEffect(() => {
    const controller =
      new AbortController();

    let timer: number | undefined;

    let firstRequest = true;

    let disposed = false;

    async function fetchDetails() {
      if (disposed) {
        return;
      }

      if (!firstRequest) {
        setRefreshing(true);
      }

      let shouldContinue = !terminal.current;

      try {
        const response =
          await getBulkCommandDetails(
            requestId,
            controller.signal,
          );

        if (disposed) {
          return;
        }

        setData(response);

        setError(null);

        setLastUpdatedAt(new Date());

        terminal.current =
          isRequestTerminal(
            response.commands,
            response.summary.totalCommands,
          );
        shouldContinue = !terminal.current;
      } catch (err) {
        if (
          disposed ||
          controller.signal.aborted
        ) {
          return;
        }

        setError(
          getBulkCommandReadError(err),
        );

        if (axios.isAxiosError(err)) {
          const status =
            err.response?.status;

          if (
            status === 401 ||
            status === 403 ||
            status === 404
          ) {
            shouldContinue = false;

            setData(null);
            setLastUpdatedAt(null);
          }
        }
      } finally {
        if (!disposed) {
          firstRequest = false;

          setLoading(false);

          setRefreshing(false);

          if (shouldContinue) {
            timer = window.setTimeout(
              () => void fetchDetails(),
              POLLING_INTERVAL_MS,
            );
          }
        }
      }
    }

    void fetchDetails();

    return () => {
      disposed = true;

      controller.abort();

      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, [requestId, refreshVersion]);

  function refresh() {
    setRefreshing(true);
    setRefreshVersion(
      (previous) => previous + 1,
    );
  }

  return {
    data,
    loading,
    refreshing,
    error,
    lastUpdatedAt,
    refresh,
  };
}
