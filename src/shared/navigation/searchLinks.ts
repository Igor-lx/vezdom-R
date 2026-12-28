import { countryKeys } from "../config/locale";
import { countries } from "../config/countries";
import { href } from "../config/routes";
import { searchLanguages, SITE_ORIGIN } from "../config/runtime/search";
import type { PageContext } from "./types";
import type { SiteLocale } from "../config/types";

export function searchLinks({ id, kind, service, access }: PageContext, locale: SiteLocale) {
  if (!id || access !== "public" || (kind !== "showcase" && !service && id !== "rentals"))
    return null;
  const url = (target: SiteLocale) => new URL(href(id, target, service?.slug), SITE_ORIGIN).href;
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
