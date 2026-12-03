import { useIdentity } from "../../auth/context/useIdentity";

export function useZoneId() {
  const { zoneId } = useIdentity("zone");

  return {
    zoneId: zoneId ?? "",
    loading: false,
    error: zoneId ? "" : "No zone is assigned to this account.",
  };
}
