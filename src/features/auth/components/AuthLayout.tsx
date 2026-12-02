import type { ReactNode } from "react";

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
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="auth-layout">
      <aside className="auth-brand-panel">
        <div className="auth-brand">
          <div className="auth-logo">
            <Zap size={25} />
          </div>

          <div>
            <strong>MDMS</strong>
            <span>Energy Management</span>
          </div>
        </div>

        <div className="auth-brand-content">
          <h1>
            Smarter energy.
            <br />
            Better decisions.
          </h1>

          <p>
            Monitor electricity consumption, manage meters and simplify energy
            operations.
          </p>

          <div className="auth-features">
            <div>
              <Gauge size={22} />
              Meter monitoring
            </div>

            <div>
              <ChartNoAxesCombined size={22} />
              Consumption analytics
            </div>

            <div>
              <ShieldCheck size={22} />
              Centralized management
            </div>
          </div>
        </div>

        <footer>
          Meter Data Management System
          <br />
          Phase 2
        </footer>
      </aside>

      <main className="auth-main">
        <div className="auth-toolbar">
          <button
            type="button"
            className="auth-theme-button"
            onClick={toggleTheme}
            aria-label={
              theme === "light" ? "Switch to dark mode" : "Switch to light mode"
            }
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
            <h1>{title}</h1>

            {subtitle && <p>{subtitle}</p>}
          </div>

          {children}
        </div>

        <footer className="auth-footer">
          © 2026 MDMS. All rights reserved.
        </footer>
      </main>
    </div>
  );
}
