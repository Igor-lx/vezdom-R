import { describe, expect, it } from "vitest";
import { initialRange, monthOptions, monthWeeks, moveDay, withStart } from "../calendar";

describe("calendar months", () => {
  it("only fills incomplete weeks, including leap years and six-row months", () => {
    for (let month = 0; month < 48; month++) {
      const first = new Date(2027, month, 1);
      const days = monthWeeks(first).flat();
      const last = days.at(-1)!;
      expect(days[0]!.getDay()).toBe(1);
      expect(last.getDay()).toBe(0);
      expect(days.filter((day) => day < first).length).toBeLessThan(7);
      expect(days.filter((day) => day >= new Date(2027, month + 1, 1)).length).toBeLessThan(7);
      expect(days.filter((day) => day.getMonth() === first.getMonth())).toHaveLength(
        new Date(2027, month + 1, 0).getDate(),
      );
    }
    expect(monthWeeks(new Date(2027, 1, 1))).toHaveLength(4);
    expect(monthWeeks(new Date(2027, 4, 1))).toHaveLength(6);
  });
  it("navigation respects leap day, month ends and the Monday week", () => {
    const leap = new Date(2028, 1, 29);
    expect(moveDay(new Date(2028, 0, 31), "PageDown")).toEqual(leap);
    expect(moveDay(leap, "ArrowRight")).toEqual(new Date(2028, 2, 1));
    expect(moveDay(leap, "Home")).toEqual(new Date(2028, 1, 28));
    expect(moveDay(leap, "End")).toEqual(new Date(2028, 2, 5));
  });
  it("limits available months and drops only dates that no longer fit", () => {
    const min = new Date(2027, 11, 30);
    const max = new Date(2028, 11, 31);
    const options = monthOptions({ min, max });
    expect(options).toHaveLength(13);
    expect(options.at(-1)).toEqual(new Date(2028, 11, 1));
    expect(initialRange({ start: min, end: max }, { min, max })).toEqual({ start: min, end: max });
    expect(initialRange({ start: new Date(2027, 11, 29) }, { min, max })).toBeUndefined();
    expect(withStart(max, max)).toEqual({ start: max, end: max });
    expect(withStart(max, min)).toEqual({ start: max });
  });
});
