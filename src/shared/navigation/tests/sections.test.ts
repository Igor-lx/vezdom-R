import { expect, it } from "vitest";
import { currentSection } from "../sections";

it("inherits the section through nested pages and ignores unrelated route metadata", () => {
  expect(
    currentSection([
      { handle: { section: "providers" } },
      { handle: { title: "Settings" } },
      { handle: undefined },
    ]),
  ).toBe("providers");
});

it("prefers the closest explicit section", () => {
  expect(
    currentSection([
      { handle: { section: "providers" } },
      { handle: { section: "customers" } },
      { handle: null },
    ]),
  ).toBe("customers");
});

it("distinguishes unscoped pages from customer pages and ignores unknown keys", () => {
  expect(currentSection([])).toBeNull();
  expect(currentSection([{ handle: { section: "toString" } }])).toBeNull();
});
