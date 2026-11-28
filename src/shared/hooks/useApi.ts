import {
  useCallback,
  useEffect,
  useState,
} from "react";

import axios from "axios";

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>(
  request: (
    signal: AbortSignal
  ) => Promise<T>
) {
  const [state, setState] =
    useState<ApiState<T>>({
      data: null,
      loading: true,
      error: null,
    });

  const [reloadKey, setReloadKey] =
    useState(0);

  const refetch = useCallback(() => {
    setReloadKey((previous) =>
      previous + 1
    );
  }, []);

  useEffect(() => {
    const controller =
      new AbortController();

    let active = true;

    async function fetchData() {
      setState((previous) => ({
        ...previous,
        loading: true,
        error: null,
      }));

      try {
        const result = await request(
          controller.signal
        );

        if (!active) return;

        setState({
          data: result,
          loading: false,
          error: null,
        });
      } catch (error: unknown) {
        if (
          !active ||
          controller.signal.aborted ||
          axios.isCancel(error)
        ) {
          return;
        }

        let message =
          "Something went wrong.";

        if (axios.isAxiosError(error)) {
          if (error.response?.status === 404) {
            message = "Record not found.";
          } else if (!error.response) {
            message =
              "Unable to connect to the server.";
          } else {
            message = error.message;
          }
        } else if (error instanceof Error) {
          message = error.message;
        }

        setState({
          data: null,
          loading: false,
          error: message,
        });
      }
    }

    void fetchData();

    return () => {
      active = false;
      controller.abort();
    };
  }, [request, reloadKey]);

  return {
    ...state,
    refetch,
  };
}