import {
  useEffect,
  useRef,
  useState,
} from "react";

import type { ReactNode } from "react";

import { ThemeContext } from "./ThemeContext";

import type { Theme } from "./ThemeContext";

import { useAuth } from "../../features/auth/context/useAuth";

import {
  getAccessToken,
} from "../../features/auth/utils/sessionStorage";

import {
  getUserPreferences,
  updateUserPreferences,
} from "../services/preferenceService";

import type {
  UserPreferences,
  UpdatePreferences,
  ThemeMode,
  Language,
} from "../services/preferenceService";

import { useToast } from "../toast/useToast";

import { getApiError } from "../../services/apiError";

import i18n from "../i18n";

interface ThemeProviderProps {
  children: ReactNode;
}

interface AccountPreferences {
  token: string;
  value: UserPreferences | null;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "system",
  language: "en",
};

function getGuestPreferences(): UserPreferences {
  try {
    const savedTheme =
      localStorage.getItem("mdms-theme");

    const savedLanguage =
      localStorage.getItem("mdms-language");

    return {
      theme:
        savedTheme === "light" ||
        savedTheme === "dark"
          ? savedTheme
          : "system",

      language:
        savedLanguage === "hi"
          ? "hi"
          : "en",
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function ThemeProvider({
  children,
}: ThemeProviderProps) {
  const { session } = useAuth();

  const { showToast } = useToast();

  const accountToken =
    session && !session.mustChangePassword
      ? getAccessToken()
      : null;

  const [guestPreferences, setGuestPreferences] =
    useState<UserPreferences>(
      getGuestPreferences,
    );

  const [accountPreferences, setAccountPreferences] =
    useState<AccountPreferences | null>(
      null,
    );

  const [systemDark, setSystemDark] =
    useState(
      () =>
        window.matchMedia(
          "(prefers-color-scheme: dark)",
        ).matches,
    );

  const [savingToken, setSavingToken] =
    useState<string | null>(null);

  const savingRef =
    useRef<string | null>(null);

  const accountReady =
    accountPreferences?.token === accountToken &&
    accountPreferences?.value != null;

  const preferences: UserPreferences =
    accountToken
      ? accountReady
        ? accountPreferences!.value!
        : DEFAULT_PREFERENCES
      : guestPreferences;

  const preferencesBusy =
    accountToken !== null &&
    (
      !accountReady ||
      savingToken === accountToken
    );

  const theme: Theme =
    preferences.theme === "system"
      ? systemDark
        ? "dark"
        : "light"
      : preferences.theme;

  const language =
    preferences.language;

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-color-scheme: dark)",
    );

    function handleChange(
      event: MediaQueryListEvent,
    ) {
      setSystemDark(event.matches);
    }

    media.addEventListener(
      "change",
      handleChange,
    );

    return () => {
      media.removeEventListener(
        "change",
        handleChange,
      );
    };
  }, []);

  useEffect(() => {
    if (!accountToken) {
      return;
    }

    const controller =
      new AbortController();

    const token = accountToken;

    async function loadPreferences() {
      try {
        const result =
          await getUserPreferences(
            token,
            controller.signal,
          );

        if (
          controller.signal.aborted ||
          getAccessToken() !== token
        ) {
          return;
        }

        setAccountPreferences({
          token,
          value: result,
        });
      } catch (error) {
        if (
          controller.signal.aborted ||
          getAccessToken() !== token
        ) {
          return;
        }

        setAccountPreferences({
          token,
          value: null,
        });

        showToast(
          getApiError(
            error,
            "Unable to load preferences. Refresh the page to retry.",
          ),
          "error",
        );
      }
    }

    void loadPreferences();

    return () => {
      controller.abort();
    };
  }, [accountToken, showToast]);

  useEffect(() => {
    document.documentElement.dataset.theme =
      theme;
  }, [theme]);

  useEffect(() => {
    if (i18n.resolvedLanguage !== language) {
      void i18n.changeLanguage(language);
    }

    document.documentElement.lang =
      language;
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "mdms-theme",
        guestPreferences.theme,
      );

      localStorage.setItem(
        "mdms-language",
        guestPreferences.language,
      );
    } catch {
      // Guest preferences still work in memory.
    }
  }, [guestPreferences]);

  async function savePreferences(
    changes: UpdatePreferences,
  ) {
    if (!accountToken) {
      setGuestPreferences(
        (previous) => ({
          ...previous,
          ...changes,
        }),
      );

      return;
    }

    if (
      !accountReady ||
      savingRef.current === accountToken
    ) {
      return;
    }

    const token = accountToken;

    savingRef.current = token;

    setSavingToken(token);

    try {
      const updated =
        await updateUserPreferences(
          changes,
          token,
        );

      if (getAccessToken() !== token) {
        return;
      }

      setAccountPreferences({
        token,
        value: updated,
      });
    } catch (error) {
      if (getAccessToken() !== token) {
        return;
      }

      showToast(
        getApiError(
          error,
          "Unable to save preferences.",
        ),
        "error",
      );
    } finally {
      if (savingRef.current === token) {
        savingRef.current = null;

        setSavingToken(null);
      }
    }
  }

  function setTheme(value: ThemeMode) {
    void savePreferences({
      theme: value,
    });
  }

  function setLanguage(value: Language) {
    void savePreferences({
      language: value,
    });
  }

  function toggleTheme() {
    setTheme(
      theme === "light"
        ? "dark"
        : "light",
    );
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,

        themeMode: preferences.theme,

        language,

        preferencesBusy,

        toggleTheme,

        setTheme,

        setLanguage,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export default ThemeProvider;