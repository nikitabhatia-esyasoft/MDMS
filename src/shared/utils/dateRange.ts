export type ReadingRange =
  | "day"
  | "week"
  | "month"
  | "year";

// function toDateString(date: Date) {
//   const year = date.getFullYear();

//   const month = String(date.getMonth() + 1).padStart(2, "0");

//   const day = String(date.getDate()).padStart(2, "0");

//   return `${year}-${month}-${day}`;
// }

export function getReadingDateRange(
  range: ReadingRange,
  referenceDate: string,
) {
  const date = new Date(
    `${referenceDate}T00:00:00Z`,
  );

  const from = new Date(date);
  const to = new Date(date);

  if (range === "week") {
    from.setUTCDate(
      from.getUTCDate() - 6,
    );
  }

  if (range === "month") {
    from.setUTCDate(1);

    to.setUTCMonth(
      to.getUTCMonth() + 1,
      0,
    );
  }

  if (range === "year") {
    from.setUTCMonth(0, 1);

    to.setUTCMonth(11, 31);
  }

  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}

function addDays(date: string, days: number) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function getReadingComparison(range: ReadingRange, referenceDate: string) {
  const current = getReadingDateRange(range, referenceDate);
  const previousReference =
    range === "week" ? addDays(referenceDate, -7) : addDays(current.from, -1);
  const previous = getReadingDateRange(range, previousReference);
  return { current, previous };
}

export function dateInIndia() {
  return new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
}

export function isReadingDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < "1900-01-01" || date > dateInIndia()) {
    return false;
  }

  const value = new Date(date);
  return Number.isFinite(value.getTime()) && value.toISOString().slice(0, 10) === date;
}

export function formatReadingPeriod({ from, to }: { from: string; to: string }) {
  return from === to ? from : from + " to " + to;
}
