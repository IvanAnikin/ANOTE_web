/**
 * Czech date/number formatting for the signed-in web app. Always in
 * Europe/Prague: pages render on a server that runs in UTC.
 * No imports, so tests can load this file directly.
 */
export const TZ = "Europe/Prague";

const dayKeyFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const timeFmt = new Intl.DateTimeFormat("cs-CZ", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const longDayFmt = new Intl.DateTimeFormat("cs-CZ", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });
const longDayYearFmt = new Intl.DateTimeFormat("cs-CZ", {
  timeZone: TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const dateTimeFmt = new Intl.DateTimeFormat("cs-CZ", {
  timeZone: TZ,
  day: "numeric",
  month: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const weekdayFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short" });
const WEEKDAY_INDEX: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

/** "2026-12-05" in Prague time. */
export function dayKey(date: Date | string): string {
  return dayKeyFmt.format(typeof date === "string" ? new Date(date) : date);
}

export function formatTime(iso: string): string {
  return timeFmt.format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return dateTimeFmt.format(new Date(iso));
}

function capitalize(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

/** "Dnes", "Včera", "Středa 3. prosince" (with the year when it is not this year). */
export function formatDayHeading(key: string, now: Date = new Date()): string {
  const today = dayKey(now);
  const yesterday = dayKey(new Date(now.getTime() - 24 * 3600 * 1000));
  if (key === today) return "Dnes";
  if (key === yesterday) return "Včera";
  const noon = new Date(`${key}T12:00:00Z`);
  const fmt = key.slice(0, 4) === today.slice(0, 4) ? longDayFmt : longDayYearFmt;
  return capitalize(fmt.format(noon));
}

/** Day key of this week's Monday in Prague time. */
export function weekStartKey(now: Date = new Date()): string {
  const idx = WEEKDAY_INDEX[weekdayFmt.format(now)] ?? 0;
  return dayKey(new Date(now.getTime() - idx * 24 * 3600 * 1000));
}

/** "45 s", "3 min", "1 h 05 min". */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return `${h} h ${String(m % 60).padStart(2, "0")} min`;
}

/** Czech plural: 1 zpráva, 2–4 zprávy, 5+ zpráv. */
export function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n >= 2 && n <= 4) return few;
  return many;
}

/** First name for the greeting ("Danila Anikin" → "Danila"). */
export function firstName(displayName: string, email: string): string {
  const name = displayName.trim().split(/\s+/)[0];
  return name || email.split("@")[0];
}

export function initials(displayName: string, email: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return email.slice(0, 2).toUpperCase();
}
