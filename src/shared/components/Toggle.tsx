import { useUiText } from "../i18n/useUiText";

interface ToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

function Toggle({
  label,
  description,
  checked,
  onChange,
  disabled = false,
}: ToggleProps) {
  const tr= useUiText();
  return (
    <div className="toggle-field">
      <div className="toggle-content">
        <span className="toggle-label">{tr(label)}</span>

        {description && <p>{tr(description)}</p>}
      </div>

      <button
        type="button"
        role="switch"
        aria-label={tr(label)}
        aria-checked={checked}
        disabled={disabled}
        className={`toggle-switch ${checked ? "toggle-checked" : ""}`}
        onClick={() => onChange(!checked)}
      >
        <span className="toggle-thumb" />
      </button>
    </div>
  );
}

export default Toggle;
