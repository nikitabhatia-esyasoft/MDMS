import ConsumptionTrend from "../../../shared/components/ConsumptionTrend";

interface ConsumptionChartProps {
  meterId: string;
}

export default function ConsumptionChart({
  meterId,
}: ConsumptionChartProps) {
  return (
    <ConsumptionTrend
      title="Energy consumption"
      meterId={meterId}
      compare={false}
    />
  );
}