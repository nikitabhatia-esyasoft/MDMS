import axios from "axios";

import API from "../../../services/http";

import type {
  BulkCommandDetails,
  BulkCommandHistoryResponse,
  BulkCommandSubmission,
  CreateBulkCommandRequest,
  CreateBulkCommandResponse,
} from "../types/bulkCommands";

const BASE_PATH = "/bulk-commands";

export async function createBulkCommand(
  request: CreateBulkCommandRequest,
  idempotencyKey: string,
): Promise<BulkCommandSubmission> {
  const response = await API.post<CreateBulkCommandResponse>(
    BASE_PATH,
    request,
    {
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
    },
  );

  const data = response.data;

  const requestId = data.requestId;

  if (!requestId) {
    throw new Error(
      "The server did not return a command request ID.",
    );
  }

  return {
    requestId,

    totalCommands:
      data.totalCommands,

    commandType: request.commandType,
  };
}

export function getBulkCommandError(
  error: unknown,
): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;

    if (status === 401) {
      return "Your session has expired. Please sign in again.";
    }

    if (status === 403) {
      return "You do not have permission to execute this command.";
    }

    if (status === 429) {
      return "Too many requests. Please wait before trying again.";
    }

    if (!error.response) {
      return (
        "The server response could not be received. " +
        "Retry the same submission to avoid duplicate commands."
      );
    }

    const data = error.response.data;

    if (typeof data === "string" && data.trim()) {
      return data;
    }

    if (typeof data?.detail === "string") {
      return data.detail;
    }

    if (typeof data?.message === "string") {
      return data.message;
    }

    if (data?.errors) {
      const errors = Object.values(
        data.errors,
      ).flat();

      const messages = errors.filter(
        (value): value is string =>
          typeof value === "string",
      );

      if (messages.length > 0) {
        return messages.join(" ");
      }
    }

    if (status === 409) {
      return "The command conflicts with an existing request.";
    }

    return "Unable to submit the bulk command.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred.";
}

export async function getBulkCommandHistory(
  query: { page: number; pageSize: number },
  signal?: AbortSignal,
): Promise<BulkCommandHistoryResponse> {
  const { data } = await API.get<BulkCommandHistoryResponse>(BASE_PATH, {
    params: query,
    signal,
  });
  return data;
}

export async function getBulkCommandDetails(
  requestId: string,
  signal?: AbortSignal,
): Promise<BulkCommandDetails> {
  const { data } = await API.get<BulkCommandDetails>(
    BASE_PATH + "/" + encodeURIComponent(requestId),
    { signal },
  );
  return data;
}

export function getBulkCommandReadError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    switch (error.response?.status) {
      case 401:
        return "Your session has expired. Please sign in again.";
      case 403:
        return "You do not have permission to view these commands.";
      case 404:
        return "Command request not found.";
      case 429:
        return "Too many requests. Please wait before refreshing again.";
    }
    if (!error.response) {
      return "Could not reach the server. Check your connection and try again.";
    }
  }
  return "Unable to load bulk command data.";
}
