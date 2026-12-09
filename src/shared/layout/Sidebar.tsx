import { NavLink } from "react-router-dom";

import { menuConfig } from "../routes/menuConfig";

import type { Role } from "../types/role";

import { useUiText } from "../i18n/useUiText";
import { usePermissions } from "../permissions/usePermissions";

interface SidebarProps {
  role: Role;
  collapsed: boolean;
  onNavigate: () => void;
}

function Sidebar({
  role,
  collapsed,
  onNavigate,
}: SidebarProps) {
  const tr = useUiText();

  const { can } = usePermissions();
  const items = menuConfig[role].filter(
    ({ requiredPermission }) => !requiredPermission || can(requiredPermission),
  );

  const roleTitle =
    role === "user"
      ? "Consumer Portal"
      : role === "zone"
        ? "Zone Administration"
        : "Enterprise Administration";

  return (
    <aside
      className={`sidebar ${
        collapsed ? "collapsed" : ""
      }`}
    >
      <div className="sidebar-role">
        {tr(roleTitle)}
      </div>

      <nav className="sidebar-nav">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path.endsWith("/bulk-commands")}
              title={tr(item.label)}
              aria-label={tr(item.label)}
              onClick={onNavigate}
              className={({ isActive }) =>
                `sidebar-link ${
                  isActive ? "active" : ""
                }`
              }
            >
              <Icon size={20} />

              <span className="sidebar-label">
                {tr(item.label)}
              </span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        MDMS
      </div>
    </aside>
  );
}

export default Sidebar;
