import axios from "axios";

import {
  clearCredential,
  getAccessToken,
  UNAUTHORIZED_EVENT,
} from "../features/auth/utils/sessionStorage";

const phase2API = axios.create({
  baseURL: import.meta.env.VITE_PHASE2_API_URL ?? "http://localhost:5000/api",

  timeout: 15000,

  allowAbsoluteUrls: false,

  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

phase2API.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (config.url === "/auth/login") {
    config.headers.delete("Authorization");
  } else if (token && !config.headers.has("Authorization")) {
    config.headers.set("Authorization", `Bearer ${token}`);
  } 

  return config;
});

phase2API.interceptors.response.use(
  (response) => response,

  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const token = getAccessToken();

      const requestToken = error.config?.headers?.get("Authorization");

      if (
        error.response?.status === 401 &&
        token &&
        requestToken === `Bearer ${token}`
      ) {
        clearCredential();

        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
      }
    }

    return Promise.reject(error);
  },
);

export default phase2API;
