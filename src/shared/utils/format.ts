import i18n from "../i18n";

function locale() {
  return i18n.resolvedLanguage === "hi" ? "hi-IN" : "en-IN";
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat(locale(), {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

export function formatDate(date?: string | null): string {
  if (!date) return i18n.t("Not available", { defaultValue: "Not available" });

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return i18n.t("Not available", { defaultValue: "Not available" });
  }

  return value.toLocaleDateString(locale(), {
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

  return value.toLocaleDateString(locale(), {
    month: "long",
    year: "numeric",
  });
}

export function formatUnits(units: number | null | undefined): string {
  return typeof units === "number" && Number.isFinite(units) ? `${new Intl.NumberFormat(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false }).format(units)} ${i18n.t("kWh", { defaultValue: "kWh" })}` : "—";
}
