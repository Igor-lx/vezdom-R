import { countries } from "./countries";
import { languages } from "../i18n/glossary";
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

export function htmlLanguage(lang: Language) {
  return lang === "me" ? "cnr-Latn" : lang;
}

export function parseLocale(country: unknown, lang: unknown): ResolvedLocale {
  return isCountry(country) && isLanguage(lang) ? { country, lang } : null;
}

export function localeFromUrl(pathname: string) {
  const [, country, lang] = pathname.split("/");
  return parseLocale(country, lang);
}

export function siteRoot({ country, lang }: SiteLocale) {
  return "/" + country + "/" + lang;
}

// Both menus change only the requested segment, keeping path parameters and URL state intact.
export function localize(url: LocalizableLocation, change: LocaleChange) {
  const current = localeFromUrl(url.pathname);
  const suffix = current ? url.pathname.slice(siteRoot(current).length) : "";
  return siteRoot({ ...(current ?? defaultLocale), ...change }) + suffix + url.search + url.hash;
}
