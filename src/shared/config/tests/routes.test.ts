import { it, expect } from "vitest";
import { href } from "../routes";
import { defaultLocale, localeFromUrl, localize, parseLocale } from "../locale";
import { services } from "../services";

it("builds country-specific links and escapes dynamic parameters", () => {
  expect(
    new Set(services.map((service) => href("service", defaultLocale, service.slug))).size,
  ).toBe(services.length);
  expect(href("fleet", { country: "montenegro", lang: "en" }, "a/b")).toBe(
    "/montenegro/en/car-rental/providers/a%2Fb",
  );
  expect(() => href("service", defaultLocale)).toThrow();
});

it("changes a single segment without rebuilding a dynamic path, query or hash", () => {
  const url = new URL(
    "https://vezdom.com/montenegro/en/car-rental/providers/a%2Fb?number=1&x=a%20b#test",
  );
  expect(localize(url, { lang: "me" })).toBe(
    "/montenegro/me/car-rental/providers/a%2Fb?number=1&x=a%20b#test",
  );
  expect(localize(url, { country: "montenegro" })).toBe(url.pathname + url.search + url.hash);
});

it("validates the country and language independently", () => {
  expect(localeFromUrl("/montenegro/me/_office")).toEqual({ country: "montenegro", lang: "me" });
  expect(localeFromUrl("/ru/partners")).toBeNull();
  expect(parseLocale("me", "me")).toBeNull();
  expect(parseLocale("montenegro", "fr")).toBeNull();
  expect(parseLocale("constructor", "ru")).toBeNull();
  expect(parseLocale("montenegro", "toString")).toBeNull();
});

it("decodes the two locale segments only, preserving the original slug and URL state", () => {
  const encoded = new URL("https://vezdom.com/%6Dontenegro/%72u/services/a%2Fb?from=x#code");
  expect(localeFromUrl(encoded.pathname)).toEqual(defaultLocale);
  expect(localize(encoded, { lang: "en" })).toBe("/montenegro/en/services/a%2Fb?from=x#code");
  expect(localeFromUrl("/montenegro/%zz/partners")).toBeNull();
});
