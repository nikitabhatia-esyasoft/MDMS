import i18n from "../i18n";

import { getDisplayPolicy } from "../policies/displayPolicy";

function locale(): string {
  const language = i18n.resolvedLanguage ?? getDisplayPolicy().language;

  return language === "hi" ? "hi-IN" : "en-IN";
}

function unavailable(): string {
  return i18n.t("Not available", {
    defaultValue: "Not available",
  });
}

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) {
    return "—";
  }

  const { currency } = getDisplayPolicy();

  return new Intl.NumberFormat(locale(), {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date?: string | null): string {
  if (!date) {
    return unavailable();
  }

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(date);

  const value = new Date(dateOnly ? `${date}T00:00:00Z` : date);

  if (Number.isNaN(value.getTime())) {
    return unavailable();
  }

  return new Intl.DateTimeFormat(locale(), {
    timeZone: dateOnly ? "UTC" : getDisplayPolicy().timezone,

    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(value);
}

export function formatDateTime(
  date?: string | number | null,
  { timeOnly = false }: { timeOnly?: boolean } = {},
): string {
  if (date == null || date === "") {
    return unavailable();
  }

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return unavailable();
  }

  return new Intl.DateTimeFormat(locale(), {
    timeZone: getDisplayPolicy().timezone,

    ...(!timeOnly && {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZoneName: "short",
    }),

    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",

    hour12: true,
  }).format(value);
}

export function formatMonth(month: string): string {
  if (!/^\d{4}-\d{2}$/.test(month)) {
    return month;
  }

  const value = new Date(`${month}-01T00:00:00Z`);

  if (Number.isNaN(value.getTime())) {
    return month;
  }

  return new Intl.DateTimeFormat(locale(), {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(value);
}

export function formatUnits(units: number | null | undefined): string {
  if (typeof units !== "number" || !Number.isFinite(units)) {
    return "—";
  }

  const formatted = new Intl.NumberFormat(locale(), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    useGrouping: false,
  }).format(units);

  return `${formatted} ${i18n.t("kWh", {
    defaultValue: "kWh",
  })}`;
}
