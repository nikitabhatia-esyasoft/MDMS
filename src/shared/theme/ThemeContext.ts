import { createContext } from "react";

import type {
  ThemeMode,
  Language,
} from "../services/preferenceService";

export type Theme =
  | "light"
  | "dark";

export interface ThemeContextType {
  theme: Theme;

  themeMode: ThemeMode;

  language: Language;

  preferencesBusy: boolean;

  toggleTheme: () => void;

  setTheme: (theme: ThemeMode) => void;

  setLanguage: (language: Language) => void;
}

export const ThemeContext =
  createContext<ThemeContextType | undefined>(
    undefined,
  );