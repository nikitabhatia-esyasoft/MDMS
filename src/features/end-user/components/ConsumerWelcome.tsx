import { CalendarDays, MapPin, Gauge, RefreshCw } from "lucide-react";

import { Select } from "../../../shared/components";

import { formatDate } from "../../../shared/utils/format";

import type { Consumer, ConsumerMeter } from "../types/consumer";

interface ConsumerWelcomeProps {
  consumer: Consumer;
  zoneName: string;
  meters: ConsumerMeter[];
  selectedMeter: ConsumerMeter | undefined;
  onMeterChange: (id: string) => void;
}

export default function ConsumerWelcome({
  consumer,
  zoneName,
  meters,
  selectedMeter,
  onMeterChange,
}: ConsumerWelcomeProps) {
  return (
    <section className="consumer-welcome">
      <div className="welcome-heading">
        <div>
          <h1>Welcome back, {consumer.name.split(" ")[0]}!</h1>

          <p>Monitor your electricity consumption and manage your bills.</p>
        </div>

        <Select
          label="Select meter"
          value={selectedMeter?.id ?? ""}
          options={meters.map((meter) => ({
            label: meter.meterNumber ?? meter.id,
            value: meter.id,
          }))}
          onChange={(event) => onMeterChange(event.target.value)}
        />
      </div>

      <div className="welcome-metadata">
        <span>
          <CalendarDays size={16} />
          {formatDate(new Date().toISOString())}
        </span>

        <span>
          <MapPin size={16} />
          {zoneName}
        </span>

        <span>
          <Gauge size={16} />
          {selectedMeter?.meterNumber ?? selectedMeter?.id ?? "No meter"}
        </span>

        <span>
          <RefreshCw size={16} />
          Last synced: {formatDate(selectedMeter?.lastSyncedAt)}
        </span>
      </div>
    </section>
  );
}
