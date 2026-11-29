export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

export function formatDate(date?: string | null): string {
  if (!date) return "Not available";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "Not available";
  }

  return value.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatMonth(month: string): string {
  const value = new Date(`${month}-01T00:00:00`);

  if (Number.isNaN(value.getTime())) {
    return month;
  }

  return value.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

export function formatUnits(units: number | null | undefined): string {
  return typeof units === "number" && Number.isFinite(units) ? `${units.toFixed(1)} kWh` : "—";
}
