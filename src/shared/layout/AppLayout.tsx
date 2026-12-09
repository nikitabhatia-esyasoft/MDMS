import { Suspense, useState } from "react";

import { Outlet } from "react-router-dom";

import { useAuth } from "../../features/auth/context/useAuth";

import LiveReadingConnectionTest from "../../features/live-readings/components/LiveReadingConnectionTest";

import Header from "./Header";
import Sidebar from "./Sidebar";

import { Loader } from "../components";

import "./layout.css";

export default function AppLayout() {
  const { session } = useAuth();

  const [collapsed, setCollapsed] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);

  function toggleSidebar() {
    if (window.innerWidth <= 768) {
      setMobileOpen((previous) => !previous);
    } else {
      setCollapsed((previous) => !previous);
    }
  }

  function closeMobileSidebar() {
    setMobileOpen(false);
  }

  if (!session) {
    return null;
  }

  const role = session.role;

  return (
    <div className="app-layout">
      <Header role={role} onToggleSidebar={toggleSidebar} />

      <div className="app-body">
        {mobileOpen && (
          <button
            type="button"
            className="sidebar-overlay"
            onClick={closeMobileSidebar}
            aria-label="Close sidebar"
          />
        )}

        <div className={`sidebar-wrapper ${mobileOpen ? "mobile-open" : ""}`}>
          <Sidebar
            role={role}
            collapsed={collapsed}
            onNavigate={closeMobileSidebar}
          />
        </div>

        <main className="main-content">
          <Suspense fallback={<Loader message="Loading page..." />}>
            {import.meta.env.DEV && <LiveReadingConnectionTest />}
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
