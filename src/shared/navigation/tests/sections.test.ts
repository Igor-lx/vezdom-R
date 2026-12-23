import { expect, it } from "vitest";
import { sectionHome } from "../sections";

it("inherits the section through nested pages and ignores unrelated route metadata", () => {
  expect(
    sectionHome([
      { handle: { section: "providers" } },
      { handle: { title: "Settings" } },
      { handle: undefined },
    ]),
  ).toBe("forProviders");
});

it("prefers the closest explicit section", () => {
  expect(
    sectionHome([
      { handle: { section: "providers" } },
      { handle: { section: "customers" } },
      { handle: null },
    ]),
  ).toBe("forCustomers");
});

it("falls back to the customer showcase for unscoped pages and unknown keys", () => {
  expect(sectionHome([])).toBe("forCustomers");
  expect(sectionHome([{ handle: { section: "toString" } }])).toBe("forCustomers");
});
