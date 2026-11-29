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

function addDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function getReadingComparison(range: ReadingRange, referenceDate: string) {
  const current = getReadingDateRange(range, referenceDate);
  if (range === "month") {
    const endOfPreviousMonth = addDays(current.from, -1);
    const days = Math.min(Number(current.to.slice(-2)), Number(endOfPreviousMonth.slice(-2)));
    return { current, previous: { from: `${endOfPreviousMonth.slice(0, 7)}-01`, to: `${endOfPreviousMonth.slice(0, 7)}-${String(days).padStart(2, "0")}` } };
  }
  const offset = range === "week" ? -7 : -1;
  return { current, previous: { from: addDays(current.from, offset), to: addDays(current.to, offset) } };
}
