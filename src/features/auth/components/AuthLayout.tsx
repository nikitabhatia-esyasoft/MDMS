import type { ReactNode } from "react";
import LanguageSelect from "../../../shared/i18n/LanguageSelect";

import { useUiText } from "../../../shared/i18n/useUiText";

import {
  Zap,
  Moon,
  Sun,
  Gauge,
  ChartNoAxesCombined,
  ShieldCheck,
} from "lucide-react";

import { useTheme } from "../../../shared/theme/useTheme";

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export default function AuthLayout({
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  const {
  theme,
  toggleTheme,
  preferencesBusy,
} = useTheme();
  const tr = useUiText();

  return (
    <div className="auth-layout">
      <aside className="auth-brand-panel">
        <div className="auth-brand">
          <div className="auth-logo">
            <Zap size={25} />
          </div>

          <div>
            <strong>MDMS</strong>
            <span>{tr("Energy Management")}</span>
          </div>
        </div>

        <div className="auth-brand-content">
          <h1>
            {tr("Smarter energy.")}
            <br />
            {tr("Better decisions.")}
          </h1>

          <p>
            {tr(
              "Monitor electricity consumption, manage meters and simplify energy operations.",
            )}
          </p>

          <div className="auth-features">
            <div>
              <Gauge size={22} />
              {tr("Meter monitoring")}
            </div>

            <div>
              <ChartNoAxesCombined size={22} />
              {tr("Consumption analytics")}
            </div>

            <div>
              <ShieldCheck size={22} />
              {tr("Centralized management")}
            </div>
          </div>
        </div>

        <footer>{tr("Meter Data Management System")}</footer>
      </aside>

      <main className="auth-main">
        <div className="auth-toolbar">
          <LanguageSelect />
          <button
            type="button"
            className="auth-theme-button"
            onClick={toggleTheme}
            disabled={preferencesBusy}
            aria-label={tr(
              theme === "light"
                ? "Switch to dark mode"
                : "Switch to light mode",
            )}
          >
            {theme === "light" ? <Moon size={21} /> : <Sun size={21} />}
          </button>
        </div>

        <div className="auth-form-container">
          <div className="auth-mobile-brand">
            <Zap size={25} />
            <strong>MDMS</strong>
          </div>

          <div className="auth-heading">
            <h1>{tr(title)}</h1>

            {subtitle && <p>{tr(subtitle)}</p>}
          </div>

          {children}
        </div>

        <footer className="auth-footer">
          {tr("© 2026 MDMS. All rights reserved.")}
        </footer>
      </main>
    </div>
  );
}
