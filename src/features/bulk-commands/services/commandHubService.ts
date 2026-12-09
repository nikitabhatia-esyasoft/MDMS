import {
  HubConnectionBuilder,
  HttpTransportType,
  LogLevel,
  type HubConnection,
} from "@microsoft/signalr";
import { getAccessToken } from "../../auth/utils/sessionStorage";

function getCommandHubUrl(): string {
  const configuredUrl = import.meta.env.VITE_COMMAND_HUB_URL;
  if (configuredUrl) return configuredUrl;

  const apiUrl = import.meta.env.VITE_PHASE2_API_URL ?? "http://localhost:5000/api";
  const url = new URL(apiUrl, window.location.origin);
  url.pathname = url.pathname.replace(/\/api\/?$/, "").replace(/\/$/, "") + "/hubs/commands";
  url.search = "";
  url.hash = "";
  return url.toString();
}

export function createCommandHubConnection(expectedToken: string): HubConnection {
  return new HubConnectionBuilder()
    .withUrl(getCommandHubUrl(), {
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
