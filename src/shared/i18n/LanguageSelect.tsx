import { useTranslation } from "react-i18next";

import { useTheme } from "../theme/useTheme";

export default function LanguageSelect() {
  const { t } = useTranslation();

  const {
    language,
    setLanguage,
    preferencesBusy,
  } = useTheme();

  function changeLanguage(
    value: string,
  ) {
    if (
      value !== "en" &&
      value !== "hi"
    ) {
      return;
    }

    setLanguage(value);
  }

  return (
    <select
      className="language-select"
      aria-label={t("Language")}
      value={language}
      disabled={preferencesBusy}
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