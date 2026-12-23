import { countries } from "../config/countries";
import { href } from "../config/routes";
import { findService } from "../config/services";
import type { Country, Language, SiteLocale } from "../config/types";

const origin = "https://vezdom.com";
// Google requires ISO 639-1. The Montenegrin route key "me" is not a language tag.
const searchLanguages = ["ru", "en"] as const satisfies readonly Language[];

export function searchLinks(id: string, locale: SiteLocale, slug?: string) {
  if (id !== "forCustomers" && id !== "forProviders" && id !== "rentals" && id !== "service")
    return null;
  if (id === "service" && !findService(slug)) return null;

  const url = (target: SiteLocale) => new URL(href(id, target, slug), origin).href;
  const alternates = searchLanguages.some((lang) => lang === locale.lang)
    ? (Object.keys(countries) as Country[]).flatMap((country) =>
        searchLanguages.map((lang) => ({
          hrefLang: lang + "-" + countries[country].region,
          href: url({ country, lang }),
        })),
      )
    : [];
  return { canonical: url(locale), alternates };
}
