import {
  getStatusLabel,
} from "../utils/commandUtils";

interface Props {
  status: string;
}

export default function CommandStatusBadge({
  status,
}: Props) {
  return (
    <span
      className={
        `bc-status bc-status-${status.toLowerCase()}`
      }
    >
      {getStatusLabel(status)}
    </span>
  );
}
