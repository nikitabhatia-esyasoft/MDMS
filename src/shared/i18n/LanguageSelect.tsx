import {
  useTranslation,
} from "react-i18next";

import type {
  AppLanguage,
} from "./index";

export default function LanguageSelect() {
  const { t, i18n } = useTranslation();

  const language: AppLanguage =
    i18n.resolvedLanguage === "hi"
      ? "hi"
      : "en";

  function changeLanguage(
    value: string,
  ) {
    if (
      value !== "en" &&
      value !== "hi"
    ) {
      return;
    }

    void i18n.changeLanguage(value);
  }

  return (
    <select
      className="language-select"
      aria-label={t("Language")}
      value={language}
      onChange={(event) =>
        changeLanguage(
          event.target.value,
        )
      }
    >
      <option value="en">
        English
      </option>

      <option value="hi">
        हिन्दी
      </option>
    </select>
  );
}