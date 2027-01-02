import { requestLimits } from "@/shared/config/runtime/request";
import type { DateRange } from "@/shared/ui";

// Only recognise complete calendar values. Free-form notes stay untouched until Apply.
function parseDay(text: string) {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(text);
  if (!match) return;
  const [, day, month, year] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return formatDay(date) === text ? date : undefined;
}

function formatDay(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return [pad(date.getDate()), pad(date.getMonth() + 1), date.getFullYear()].join(".");
}

export function parseTiming(text: string) {
  const parts = text.trim().split(/\s*[–—-]\s*/);
  const start = parseDay(parts[0] ?? "");
  if (!start) return;
  if (parts.length === 1) return { start };
  const end = parseDay(parts[1] ?? "");
  if (parts.length === 2 && end && end >= start) return { start, end };
}

export function formatTiming(range?: DateRange) {
  if (!range) return "";
  const start = formatDay(range.start);
  return range.end ? start + "–" + formatDay(range.end) : start;
}

export function requestDateBounds(today: Date) {
  // Day zero of the following month includes the entire last month, even in leap years.
  const lastMonth = today.getMonth() + requestLimits.calendarMonthsAhead;
  return { min: today, max: new Date(today.getFullYear(), lastMonth + 1, 0) };
}
