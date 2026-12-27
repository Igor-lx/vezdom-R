import { countries } from "./countries.ts";
import { languages } from "../i18n/glossary.ts";
import type {
  Country,
  Language,
  SiteLocale,
  ResolvedLocale,
  LocaleChange,
  LocalizableLocation,
} from "./types";

export const defaultLocale = { country: "montenegro", lang: "ru" } as const satisfies SiteLocale;
export const isLanguage = (input: unknown): input is Language =>
  typeof input === "string" && Object.hasOwn(languages, input);
export const isCountry = (input: unknown): input is Country =>
  typeof input === "string" && Object.hasOwn(countries, input);

export const countryKeys = Object.keys(countries).filter(isCountry);

export function htmlLanguage(lang: Language) {
  return lang === "me" ? "cnr-Latn" : lang;
}

export function parseLocale(country: unknown, lang: unknown): ResolvedLocale {
  return isCountry(country) && isLanguage(lang) ? { country, lang } : null;
}

// Only decode the prefix. Keep the rest of the address (including %2F) intact.
function splitAddress(pathname: string) {
  const [, country, lang, ...rest] = pathname.split("/");
  if (!country || !lang) return null;
  try {
    const locale = parseLocale(decodeURIComponent(country), decodeURIComponent(lang));
    return locale && { locale, suffix: rest.length ? "/" + rest.join("/") : "" };
  } catch (error) {
    if (error instanceof URIError) return null;
    throw error;
  }
}

export function localeFromUrl(pathname: string) {
  return splitAddress(pathname)?.locale ?? null;
}

export function pageIdentity(pathname: string) {
  const address = splitAddress(pathname);
  return address ? address.locale.country + address.suffix : pathname;
}

// The scroll and focus scope stays the same across both locale switches.
export function pagePath(pathname: string) {
  return splitAddress(pathname)?.suffix ?? pathname;
}

export function siteRoot({ country, lang }: SiteLocale) {
  return "/" + country + "/" + lang;
}

// Both menus change only the requested segment, keeping path parameters and URL state intact.
export function localize(url: LocalizableLocation, change: LocaleChange) {
  const address = splitAddress(url.pathname);
  const target = siteRoot({ ...(address?.locale ?? defaultLocale), ...change });
  return target + (address?.suffix ?? "") + url.search + url.hash;
}
