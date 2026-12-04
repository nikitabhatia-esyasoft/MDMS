import type {
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

import { useUiText } from "../i18n/useUiText";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "danger"
  | "ghost";

type ButtonSize =
  | "sm"
  | "md"
  | "lg";

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
}

function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  disabled,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const tr = useUiText();

  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`ui-button button-${variant} button-${size} ${className}`}
    >
      {loading
        ? <span className="button-spinner" />
        : icon}

      {loading
        ? tr("Loading...")
        : typeof children === "string"
          ? tr(children)
          : children}
    </button>
  );
}

export default Button;