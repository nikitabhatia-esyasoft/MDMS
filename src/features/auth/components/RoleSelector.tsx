import { UserRound, MapPin, Building2 } from "lucide-react";

import type { Role } from "../../../shared/types/role";

interface RoleSelectorProps {
  value: Role;
  onChange: (role: Role) => void;
  disabled?: boolean;
}

const roles = [
  {
    value: "user",
    label: "Consumer",
    icon: UserRound,
  },
  {
    value: "zone",
    label: "Zone Admin",
    icon: MapPin,
  },
  {
    value: "enterprise",
    label: "Enterprise",
    icon: Building2,
  },
] as const;

export default function RoleSelector({
  value,
  onChange,
  disabled = false,
}: RoleSelectorProps) {
  return (
    <fieldset className="role-selector" disabled={disabled}>
      <legend>Select your role</legend>

      <div className="role-options">
        {roles.map((role) => {
          const Icon = role.icon;

          return (
            <label
              key={role.value}
              className={`role-option ${
                value === role.value ? "role-option-active" : ""
              }`}
            >
              <input
                type="radio"
                name="demo-role"
                value={role.value}
                checked={value === role.value}
                onChange={() => onChange(role.value)}
              />

              <Icon size={23} />

              <span>{role.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
