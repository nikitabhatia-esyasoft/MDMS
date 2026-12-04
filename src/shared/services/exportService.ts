import axios from "axios";

import API from '../../services/http'
import { buildListParams } from "../../services/api";
import type { ListQuery } from "../types/api";


export type ExportResource = "meters" | "audit-logs";

export async function downloadCsv(resource: ExportResource, query: ListQuery) {
  const params = buildListParams(query);

  delete params._page;
  delete params._per_page;

  try {
    const response = await API.get<Blob>(`/exports/${resource}`, {
      params,
      responseType: "blob",
      timeout: 60000,
    });

    const url = URL.createObjectURL(response.data);

    const link = document.createElement("a");

    link.href = url;

    link.download = `${resource}-${new Date().toISOString().slice(0, 10)}.csv`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
      const text = await error.response.data.text();

      let message = "CSV export failed.";

      try {
        const problem = JSON.parse(text);

        message = problem.detail ?? problem.title ?? message;
      } catch {
        // Response was not JSON.
      }

      // eslint-disable-next-line preserve-caught-error
      throw new Error(message);
    }

    throw error;
  }
}
