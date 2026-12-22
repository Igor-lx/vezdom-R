import { it, expect } from "vitest";
import { href, localize } from "../routes";
import { services } from "../services";
it("builds unique URLs for the 12 known services", () => {
  expect(new Set(services.map((service) => href("service", "me", service.slug))).size).toBe(12);
  expect(href("fleet", "en", "a/b")).toBe("/en/car-rental/providers/a%2Fb");
  expect(() => href("service", "ru")).toThrow();
});
it("keeps office path and query while switching lang", () => {
  expect(localize(new URL("http://localhost/_office/customers?number=1&lang=en#test"), "me")).toBe(
    "/_office/customers?number=1&lang=me#test",
  );
});
