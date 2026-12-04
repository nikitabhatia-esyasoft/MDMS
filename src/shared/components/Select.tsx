import { useId } from "react";

import type { SelectHTMLAttributes } from "react";
import { useUiText } from "../i18n/useUiText";

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
  placeholder?: string;
}

function Select({
  label,
  options,
  error,
  placeholder,
  id,
  required,
  className = "",
  ...props
}: SelectProps) {
  const tr = useUiText();
  const generatedId = useId();

  const selectId = id ?? generatedId;

  return (
    <div className="form-field">
      {label && (
        <label htmlFor={selectId} className="form-label">
          {tr(label)}
          {required && <span className="required-mark"> *</span>}
        </label>
      )}

      <select
        {...props}
        id={selectId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${selectId}-error` : undefined}
        className={`form-input ${error ? "form-input-error" : ""} ${className}`}
      >
        {placeholder && (
          <option value="" disabled>
            {tr(placeholder)}
          </option>
        )}

        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {tr(option.label)}
          </option>
        ))}
      </select>

      {error && (
        <span id={`${selectId}-error`} className="form-error">
          {tr(error)}
        </span>
      )}
    </div>
  );
}

export default Select;
