import ConsumptionTrend from "../../../shared/components/ConsumptionTrend";

interface Props {
  zoneId: string;
  meterId?: string;
}

export default function ZoneConsumptionChart({
  zoneId,
  meterId,
}: Props) {
  return (
    <ConsumptionTrend
      title="Consumption trend"
      zoneId={zoneId}
      meterId={meterId}
    />
  );
}