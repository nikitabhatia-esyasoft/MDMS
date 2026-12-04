import i18n from "i18next";

import {
  initReactI18next,
} from "react-i18next";

import en from "./locales/en";
import hi from "./locales/hi";

export type AppLanguage = "en" | "hi";

const STORAGE_KEY = "mdms-language";

function getInitialLanguage(): AppLanguage {
  try {
    const saved =
      localStorage.getItem(STORAGE_KEY);

    return saved === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
}

const initialLanguage =
  getInitialLanguage();

void i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: en,
      },
      hi: {
        translation: hi,
      },
    },

    lng: initialLanguage,

    fallbackLng: "en",

    supportedLngs: ["en", "hi"],

    keySeparator: false,

    nsSeparator: false,

    initAsync: false,

    interpolation: {
      escapeValue: false,
    },

    react: {
      useSuspense: false,
    },
  });

document.documentElement.lang =
  initialLanguage;

i18n.on("languageChanged", (language) => {
  document.documentElement.lang = language;

  try {
    localStorage.setItem(
      STORAGE_KEY,
      language,
    );
  } catch {
    // Language switching still works.
  }
});

export default i18n;