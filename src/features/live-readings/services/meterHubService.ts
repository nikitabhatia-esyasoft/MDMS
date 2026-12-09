import {
  HubConnectionBuilder,
  HttpTransportType,
  LogLevel,
  type HubConnection,
} from "@microsoft/signalr";

import { getAccessToken } from "../../auth/utils/sessionStorage";

export const METER_READINGS_EVENT = "MeterReadingsReceived";

function getMeterHubUrl(): string {
  const configuredUrl = import.meta.env.VITE_METER_HUB_URL;

  if (configuredUrl) {
    return configuredUrl;
  }

  const apiUrl =
    import.meta.env.VITE_PHASE2_API_URL ?? "http://localhost:5000/api";

  const url = new URL(apiUrl, window.location.origin);

  url.pathname =
    url.pathname.replace(/\/api\/?$/, "").replace(/\/$/, "") + "/hubs/meters";

  url.search = "";

  url.hash = "";

  return url.toString();
}

export function createMeterHubConnection(expectedToken: string): HubConnection {
  return new HubConnectionBuilder()
    .withUrl(getMeterHubUrl(), {
      accessTokenFactory: () => {
        const currentToken = getAccessToken();

        if (!currentToken || currentToken !== expectedToken) {
          throw new Error("The authenticated session has changed.");
        }

        return currentToken;
      },

      transport: HttpTransportType.LongPolling,

      withCredentials: false,
    })
    .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
    .configureLogging(LogLevel.Warning)
    .build();
}
