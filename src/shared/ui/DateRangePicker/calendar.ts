import type { CalendarBounds, DateRange, DateRangePickerProps } from "./types";

// Calendar arithmetic uses civil dates. A local day can span 23 or 25 hours.
export function dayOf(date: Date, offset = 0) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
}
export function monthOf(date: Date, offset = 0) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}
export function shiftMonth(date: Date, offset: number) {
  const month = monthOf(date, offset);
  const last = dayOf(monthOf(month, 1), -1);
  return dayOf(month, Math.min(last.getDate(), date.getDate()) - 1);
}

export const mondayIndex = (date: Date) => (date.getDay() + 6) % 7;

export function monthWeeks(date: Date) {
  const month = monthOf(date);
  const first = dayOf(month, -mondayIndex(month));
  const last = dayOf(monthOf(month, 1), -1);
  const count = Math.ceil((mondayIndex(month) + last.getDate()) / 7);
  return Array.from({ length: count }, (_, row) =>
    Array.from({ length: 7 }, (_, col) => dayOf(first, row * 7 + col)),
  );
}

export function monthOptions({ min, max }: CalendarBounds) {
  const result = [];
  for (let month = monthOf(min); month <= max; month = monthOf(month, 1)) result.push(month);
  return result;
}

export function inBounds(date: Date, { min, max }: CalendarBounds) {
  return date >= min && date <= max;
}

export function withStart(start: Date, end?: Date): DateRange {
  return end && end >= start ? { start, end } : { start };
}

export function initialRange(value: DateRangePickerProps["value"], bounds: CalendarBounds) {
  if (!value || !inBounds(value.start, bounds)) return undefined;
  return withStart(value.start, value.end && inBounds(value.end, bounds) ? value.end : undefined);
}

export function moveDay(day: Date, key: string) {
  switch (key) {
    case "ArrowLeft":
      return dayOf(day, -1);
    case "ArrowRight":
      return dayOf(day, 1);
    case "ArrowUp":
      return dayOf(day, -7);
    case "ArrowDown":
      return dayOf(day, 7);
    case "Home":
      return dayOf(day, -mondayIndex(day));
    case "End":
      return dayOf(day, 6 - mondayIndex(day));
    case "PageUp":
      return shiftMonth(day, -1);
    case "PageDown":
      return shiftMonth(day, 1);
  }
}
