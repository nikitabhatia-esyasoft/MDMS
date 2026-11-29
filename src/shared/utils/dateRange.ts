export type ReadingRange = "day" | "week" | "month";

function toDateString(date: Date) {
  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getReadingDateRange(
  range: ReadingRange,
  referenceDate: string,
) {
  const to = new Date(`${referenceDate}T00:00:00`);

  const from = new Date(to);

  if (range === "week") {
    from.setDate(from.getDate() - 6);
  }

  if (range === "month") {
    from.setDate(1);
  }

  return {
    from: toDateString(from),
    to: toDateString(to),
  };
}
