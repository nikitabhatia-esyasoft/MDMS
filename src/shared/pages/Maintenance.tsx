import {
  Wrench,
  RefreshCw,
  Home,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
  Button,
  UtilityPage,
} from "../components";

export default function Maintenance() {
  const navigate = useNavigate();

  return (
    <UtilityPage
      code="503"
      title="Under maintenance"
      description="MDMS is temporarily unavailable for scheduled maintenance. Please check back shortly."
      icon={<Wrench size={44} />}
      actions={
        <>
          <Button
            variant="secondary"
            icon={<RefreshCw size={18} />}
            onClick={() =>
              window.location.reload()
            }
          >
            Refresh page
          </Button>

          <Button
            icon={<Home size={18} />}
            onClick={() => navigate("/login")}
          >
            Back to login
          </Button>
        </>
      }
    />
  );
}