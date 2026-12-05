import {
  useTranslation,
} from "react-i18next";

import hi from "./locales/hi";

const translationKeys = new Map(
  Object.keys(hi).map((key) => [
    key.toLowerCase(),
    key,
  ]),
);

export function useUiText() {
  const { t, i18n } = useTranslation();

  return function tr(text: string): string {
    if (
      i18n.resolvedLanguage !== "hi"
    ) {
      return text;
    }

    const key = translationKeys.get(
      text.toLowerCase(),
    );

    return key
      ? t(key, {
          defaultValue: text,
        })
      : text;
  };
}