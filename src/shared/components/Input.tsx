import { useId } from "react";

import type { ComponentPropsWithRef } from "react";
import { useUiText } from "../i18n/useUiText";
interface InputProps extends ComponentPropsWithRef<"input"> {
  label?: string;
  error?: string;
  helperText?: string;
}

function Input({
  label,
  error,
  helperText,
  id,
  required,
  className = "",
  ...props
}: InputProps) {
  const tr = useUiText();
  const generatedId = useId();

  const inputId = id ?? generatedId;

  const descriptionId = `${inputId}-description`;

  return (
    <div className="form-field">
      {label && (
        <label htmlFor={inputId} className="form-label">
          {tr(label)}

          {required && <span className="required-mark"> *</span>}
        </label>
      )}

      <input
        {...props}
        placeholder={props.placeholder ? tr(props.placeholder) : undefined}
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error || helperText ? descriptionId : undefined}
        className={`form-input ${error ? "form-input-error" : ""} ${className}`}
      />

      {(error || helperText) && (
        <span
          id={descriptionId}
          className={error ? "form-error" : "form-helper"}
        >
          {tr(error || helperText || "")}
        </span>
      )}
    </div>
  );
}

export default Input;
