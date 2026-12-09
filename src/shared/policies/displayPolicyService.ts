import API from "../../services/http";

import type { DisplayPolicy } from "./displayPolicy";

export async function fetchDisplayPolicy(
  signal?: AbortSignal,
): Promise<DisplayPolicy> {
  const response = await API.get<DisplayPolicy>("/policies/display", {
    signal,
  });

  return response.data;
}
