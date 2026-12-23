import { it, expect } from "vitest";
import { href, localize, languageFromUrl } from "../routes";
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

it("uses the same locale for initial load and client navigation", () => {
  expect(languageFromUrl(new URL("http://localhost/en/requests?lang=ru"))).toBe("en");
  expect(languageFromUrl(new URL("http://localhost/_office?lang=me"))).toBe("me");
  expect(languageFromUrl(new URL("http://localhost/_office/unknown?lang=xx"))).toBe("ru");
  expect(languageFromUrl(new URL("http://localhost/_office2?lang=en"))).toBe("ru");
});
