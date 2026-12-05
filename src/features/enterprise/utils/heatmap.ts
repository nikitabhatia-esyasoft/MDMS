export type HeatmapLevel =
  | "missing"
  | "zero"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5";

export function getHeatmapLevel(
  units: number | null,
  maxUnits: number,
): HeatmapLevel {
  if (units === null) {
    return "missing";
  }

  if (units <= 0 || maxUnits <= 0) {
    return "zero";
  }

  const ratio = Math.min(
    1,
    units / maxUnits,
  );

  if (ratio <= 0.2) return "1";

  if (ratio <= 0.4) return "2";

  if (ratio <= 0.6) return "3";

  if (ratio <= 0.8) return "4";

  return "5";
}

export function getCurrentPeriod() {
  const parts =
    new Intl.DateTimeFormat(
      "en-GB",
      {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "numeric",
      },
    ).formatToParts(new Date());

  const year = Number(
    parts.find(
      (part) => part.type === "year",
    )?.value,
  );

  const month = Number(
    parts.find(
      (part) => part.type === "month",
    )?.value,
  );

  return {
    year,
    month,
  };
}