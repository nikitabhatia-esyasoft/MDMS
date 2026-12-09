import axios from "axios";

import API from "../../../services/http";

import type {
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
