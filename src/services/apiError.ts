import axios from "axios";

interface ApiProblem {
  title?: string;
  detail?: string;
  status?: number;
  errors?: Record<string, string[]>;
}

export function getApiError(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError<ApiProblem>(error)) {
    const problem = error.response?.data;

    if (problem?.errors) {
      const messages = Object.values(problem.errors).flat();

      if (messages.length > 0) {
        return messages.join(" ");
      }
    }

    if (problem?.detail) {
      return problem.detail;
    }

    if (problem?.title) {
      return problem.title;
    }

    if (error.response?.status === 429) {
      return "Too many login attempts. Please try again later.";
    }

    if (!error.response) {
      return "Unable to connect to the MDMS backend. Check that it is running.";
    }
  }

  if (error instanceof Error && !axios.isAxiosError(error)) {
    return error.message;
  }

  return fallback;
}
