import { expect, it } from "vitest";
import { formatTiming, parseTiming, requestDateBounds } from "../timing";

it("keeps the whole month twelve months ahead, including a leap February", () => {
  expect(requestDateBounds(new Date(2027, 0, 2)).max).toEqual(new Date(2028, 0, 31));
  expect(requestDateBounds(new Date(2027, 1, 28)).max).toEqual(new Date(2028, 1, 29));
  expect(requestDateBounds(new Date(2028, 1, 29)).max).toEqual(new Date(2029, 1, 28));
});

it("converts a date or period to a free text request without timezone conversion", () => {
  const start = new Date(2027, 11, 31);
  const end = new Date(2028, 1, 29);
  expect(requestDateBounds(start)).toEqual({ min: start, max: new Date(2028, 11, 31) });
  expect(formatTiming({ start })).toBe("31.12.2027");
  expect(parseTiming(formatTiming({ start, end }))).toEqual({ start, end });
  expect(parseTiming(formatTiming({ start, end: start }))).toEqual({ start, end: start });
  expect(parseTiming("31.12.2027 - 29.02.2028")).toEqual({ start, end });
  expect(formatTiming()).toBe("");
});

it.each([
  "Суббота",
  "29.02.2027",
  "31.04.2028",
  "01.01.2028 после 12",
  "21.05.2028–20.05.2028",
  "22.03.2027–",
])("leaves %s as unstructured text", (text) => {
  expect(parseTiming(text)).toBeUndefined();
});
