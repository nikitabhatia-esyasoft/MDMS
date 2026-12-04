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
  if (range === "month") {
    const endOfPreviousMonth = addDays(current.from, -1);
    const days = Math.min(Number(current.to.slice(-2)), Number(endOfPreviousMonth.slice(-2)));
    return { current, previous: { from: `${endOfPreviousMonth.slice(0, 7)}-01`, to: `${endOfPreviousMonth.slice(0, 7)}-${String(days).padStart(2, "0")}` } };
  }
  const offset = range === "week" ? -7 : -1;
  return { current, previous: { from: addDays(current.from, offset), to: addDays(current.to, offset) } };
}
