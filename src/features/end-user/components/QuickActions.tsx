import { Link } from "react-router-dom";

import {
  CreditCard,
  History,
  ChartNoAxesCombined,
  Bell,
  ArrowUpRight,
} from "lucide-react";

const actions = [
  {
    label: "Pay bill",
    description: "View outstanding bills",
    icon: CreditCard,
    path: "/user/bills?status=unpaid",
  },
  {
    label: "View bill history",
    description: "Explore previous bills",
    icon: History,
    path: "/user/bills",
  },
  {
    label: "Detailed usage",
    description: "Analyse meter readings",
    icon: ChartNoAxesCombined,
    path: "/user/meter-data",
  },
  {
    label: "Manage notifications",
    description: "View important updates",
    icon: Bell,
    path: "/user/alerts",
  },
];

export default function QuickActions() {
  return (
    <section className="consumer-panel">
      <h2>Quick actions</h2>

      <div className="quick-actions-grid">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link key={action.label} to={action.path} className="quick-action">
              <div className="quick-action-icon">
                <Icon size={24} />
              </div>

              <div className="quick-action-text">
                <h3>{action.label}</h3>
                <p>{action.description}</p>
              </div>

              <ArrowUpRight size={16} />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
