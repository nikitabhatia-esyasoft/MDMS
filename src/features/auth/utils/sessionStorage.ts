import type { StoredCredential } from "../types/auth";

const STORAGE_KEY = "mdms-auth-v2";

export const UNAUTHORIZED_EVENT = "mdms:unauthorized";

function isCredential(value: unknown): value is StoredCredential {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const data = value as Record<string, unknown>;

  return (
    typeof data.accessToken === "string" &&
    data.accessToken.length > 0 &&
    typeof data.expiresAt === "string" &&
    Number.isFinite(Date.parse(data.expiresAt))
  );
}

function readStorage(storage: Storage): StoredCredential | null {
  try {
    const raw = storage.getItem(STORAGE_KEY);

    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);

    if (isCredential(parsed)) {
      return parsed;
    }

    storage.removeItem(STORAGE_KEY);
  } catch {
    return null;
  }

  return null;
}

function loadCredential(): StoredCredential | null {
  try {
    return readStorage(sessionStorage) ?? readStorage(localStorage);
  } catch {
    return null;
  }
}

let credential = loadCredential();

export function getCredential(): StoredCredential | null {
  return credential;
}

export function getAccessToken(): string | null {
  return credential?.accessToken ?? null;
}

export function clearCredential(): void {
  const previousToken = credential?.accessToken;

  credential = null;

  try {
    for (const storage of [localStorage, sessionStorage]) {
      const raw = storage.getItem(STORAGE_KEY);

      if (raw && previousToken) {
        try {
          const stored = JSON.parse(raw);

          if (stored.accessToken === previousToken) {
            storage.removeItem(STORAGE_KEY);
          }
        } catch {
          storage.removeItem(STORAGE_KEY);
        }
      }

      storage.removeItem("mdms-session");
    }

    sessionStorage.removeItem("mdms-role");
  } catch {
    // In-memory authentication is already cleared.
  }
}

export function saveCredential(
  value: StoredCredential,
  rememberMe: boolean,
): void {
  if (!isCredential(value) || Date.parse(value.expiresAt) <= Date.now()) {
    throw new Error("The server returned an invalid session.");
  }

  clearCredential();

  credential = value;

  try {
    localStorage.removeItem(STORAGE_KEY);

    sessionStorage.removeItem(STORAGE_KEY);
    const storage = rememberMe ? localStorage : sessionStorage;

    storage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Authentication remains available in memory.
  }
}
