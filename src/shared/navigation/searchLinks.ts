import { countryKeys } from "../config/locale";
import { countries } from "../config/countries";
import { href } from "../config/routes";
import type { PageContext } from "./types";
import type { Language, SiteLocale } from "../config/types";

const origin = "https://vezdom.com";
// Google requires ISO 639-1. The Montenegrin route key "me" is not a language tag.
const searchLanguages = ["ru", "en"] as const satisfies readonly Language[];

export function searchLinks({ id, kind, service, access }: PageContext, locale: SiteLocale) {
  if (!id || access !== "public" || (kind !== "showcase" && !service && id !== "rentals"))
    return null;
  const url = (target: SiteLocale) => new URL(href(id, target, service?.slug), origin).href;
  const alternates = searchLanguages.some((lang) => lang === locale.lang)
    ? countryKeys.flatMap((country) =>
        searchLanguages.map((lang) => ({
          hrefLang: lang + "-" + countries[country].region,
          href: url({ country, lang }),
        })),
      )
    : [];
  return { canonical: url(locale), alternates };
}
