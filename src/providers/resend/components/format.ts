// Formatting helpers for the templates: amounts and dates in the email's locale and the
// theme's time zone, whatever the server runs on.

export const money = (amount: number, currency: string, locale: string) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount);

/** "November 14" / "14 de noviembre" */
export const formatDay = (iso: string, locale: string, timeZone: string) =>
  new Intl.DateTimeFormat(locale, {
    timeZone,
    day: "numeric",
    month: "long",
  }).format(new Date(iso));

/** "November 14 at 6:45 PM" / "14 de noviembre, 18:45" */
export const formatDateTime = (iso: string, locale: string, timeZone: string) =>
  new Intl.DateTimeFormat(locale, {
    timeZone,
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));

/** "Tuesday, November 18 – Thursday, November 20", shared parts written once. */
export const formatDayRange = (
  from: string,
  to: string,
  locale: string,
  timeZone: string,
) =>
  new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).formatRange(new Date(from), new Date(to));
