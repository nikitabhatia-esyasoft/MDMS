import { useUiText } from "../i18n/useUiText";
interface LoaderProps {
  size?: "sm" | "md" | "lg";
  message?: string;
  fullPage?: boolean;
}

function Loader({
  size = "md",
  message = "Loading...",
  fullPage = false,
}: LoaderProps) {
  const tr = useUiText();
  return (
    <div
      className={`loader-container ${fullPage ? "loader-full-page" : ""}`}
      role="status"
    >
      <div className={`loader-spinner loader-${size}`} aria-hidden="true" />

      <span>{tr(message)}</span>
    </div>
  );
}

export default Loader;
